import { randomUUID } from 'node:crypto';

const sha = /^[a-f0-9]{40}$/;
const idPattern = /^[a-z0-9-]{3,80}$/;
const transitions = {
  building: ['candidate-verified', 'failed'],
  'candidate-verified': ['promoting-git', 'promoting-host', 'failed'],
  'promoting-git': ['git-promoted', 'reconcile'],
  'git-promoted': ['promoting-host', 'reconcile'],
  'promoting-host': ['verifying-live', 'reconcile'],
  'verifying-live': ['successful', 'reconcile'],
  reconcile: ['successful', 'aborted'],
  successful: [], failed: [], aborted: [],
};
const terminal = entry => ['successful', 'failed', 'aborted'].includes(entry.status);
const mutationPhases = new Set(['promoting-git','git-promoted','promoting-host','verifying-live','reconcile']);

function validate(state) {
  if (state?.version !== 1 || !Array.isArray(state.entries)) throw new Error('Invalid ledger');
  const ids = new Set();
  const locks = new Set();
  for (const entry of state.entries) {
    if (!idPattern.test(entry.id) || ids.has(entry.id) || !sha.test(entry.commit) ||
        !Object.hasOwn(transitions, entry.status) || !/^(main|v[1-9]\d*)$/.test(entry.destination) ||
        !['release','rollback'].includes(entry.kind) || (entry.kind === 'rollback' && entry.destination !== 'main') ||
        !/^[a-f0-9-]{36}$/.test(entry.claim) || (!terminal(entry) && locks.has(entry.destination))) {
      throw new Error('Invalid ledger entry');
    }
    ids.add(entry.id);
    if (!terminal(entry)) locks.add(entry.destination);
  }
  return state;
}

export function createLedger(store) {
  async function edit(apply) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const { revision, state } = await store.read();
      const entries = structuredClone(validate(state).entries);
      const result = apply(entries);
      if (!result) return null;
      if (await store.write(revision, validate({ version: 1, entries }))) return result;
    }
    throw new Error('Release ledger contention');
  }
  return {
    async get(id) {
      const { state } = await store.read();
      return validate(state).entries.find(entry => entry.id === id);
    },
    claim({ id, commit, destination, kind = 'release' }) {
      const claim = randomUUID();
      return edit(entries => {
        if (entries.some(entry => entry.id === id || entry.destination === destination && !terminal(entry))) return null;
        entries.push({ id, claim, commit, destination, kind, status: 'building' });
        return claim;
      });
    },
    transition(id, claim, expected, next, identity = {}) {
      return edit(entries => {
        const entry = entries.find(candidate => candidate.id === id);
        if (!entry || entry.claim !== claim || entry.status !== expected ||
            !transitions[expected].includes(next) || (expected === 'reconcile' && next !== 'reconcile')) {
          throw new Error('Invalid release state transition');
        }
        const { artifactId, productionCommit } = identity;
        if (artifactId !== undefined && (!/^[a-zA-Z0-9_-]{1,160}$/.test(artifactId) ||
            entry.artifactId && entry.artifactId !== artifactId) ||
            productionCommit !== undefined && (!sha.test(productionCommit) ||
            entry.productionCommit && entry.productionCommit !== productionCommit)) throw new Error('Invalid release identity');
        Object.assign(entry, { status: next }, artifactId ? { artifactId } : {}, productionCommit ? { productionCommit } : {});
        return next;
      });
    },
    reconcile(id, claim, expected, observation) {
      return edit(entries => {
        const entry = entries.find(candidate => candidate.id === id);
        if (!entry || entry.claim !== claim || entry.status !== expected || terminal(entry)) {
          throw new Error('Invalid reconciliation request');
        }
        // Only call from an authorized recovery process after the old runner has stopped.
        if (mutationPhases.has(expected)) {
          if (observation.kind !== 'verified' || !entry.artifactId ||
              observation.artifactId !== entry.artifactId || !observation.healthy ||
              (entry.destination === 'main' && (!entry.productionCommit ||
                entry.productionCommit !== observation.productionCommit))) return null;
          entry.status = 'successful';
        } else {
          if (observation.kind !== 'no-production-mutation') return null;
          entry.status = 'aborted';
        }
        return entry.status;
      });
    },
  };
}

// request receives GitHub REST paths, methods and JSON bodies. Auth and transport
// are owned by the caller. This adapter never creates a branch or reads credentials.
export function githubLedgerStore(request) {
  const ref = '/git/refs/heads/release-state';
  const path = 'release-state.json';
  async function tip() {
    const result = await request('GET', '/git/ref/heads/release-state');
    if (result.status !== 200 || !sha.test(result.data?.object?.sha)) throw new Error('Release-state ref unavailable');
    return result.data.object.sha;
  }
  return {
    async read() {
      const revision = await tip();
      const result = await request('GET', '/contents/' + path + '?ref=' + revision);
      if (result.status !== 200 || result.data?.encoding !== 'base64') throw new Error('Release ledger unavailable');
      return { revision, state: JSON.parse(Buffer.from(result.data.content, 'base64').toString('utf8')) };
    },
    async write(revision, state) {
      if (!sha.test(revision)) throw new Error('Invalid ledger revision');
      if (await tip() !== revision) return false;
      const tree = await request('POST', '/git/trees', { tree: [
        { path, mode: '100644', type: 'blob', content: JSON.stringify(validate(state)) + '\n' },
      ] });
      if (tree.status !== 201 || !sha.test(tree.data?.sha)) throw new Error('Cannot write ledger tree');
      const commit = await request('POST', '/git/commits', {
        message: 'Record release state', tree: tree.data.sha, parents: [revision],
      });
      if (commit.status !== 201 || !sha.test(commit.data?.sha)) throw new Error('Cannot write ledger commit');
      let update;
      try {
        update = await request('PATCH', ref, { sha: commit.data.sha, force: false });
      } catch {
        // A lost acknowledgement must never imply authority to mutate production.
        throw new Error('Ledger update outcome unknown; reconcile before proceeding');
      }
      if (update.status === 200 && update.data?.object?.sha === commit.data.sha) return true;
      if ([409, 422].includes(update.status) && await tip() !== revision) return false;
      throw new Error('Release-state update rejected or unconfirmed');
    },
  };
}
