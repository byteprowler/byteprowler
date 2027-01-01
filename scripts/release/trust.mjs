export function validateDefaultBranch(repository) {
  if (repository?.default_branch !== 'main') throw new Error('Authoritative workflows require main as default');
}

export function verifyGenerationRun(repository, run, targetBranch, workflow) {
  validateDefaultBranch(repository);
  if (workflow?.path !== '.github/workflows/generation-caller.yml' || workflow.state !== 'active' ||
      !Number.isSafeInteger(workflow.id) || workflow.id <= 0 || run?.workflow_id !== workflow.id ||
      !Number.isSafeInteger(repository.id) || run.repository?.id !== repository.id ||
      run.head_repository?.id !== repository.id ||
      run.event !== 'push' || run.conclusion !== 'success' || run.head_branch !== targetBranch ||
      !/^v[1-9]\d*$/.test(targetBranch) || !/^[a-f0-9]{40}$/.test(run.head_sha)) {
    throw new Error('Untrusted generation CI event');
  }
  return run.head_sha;
}
