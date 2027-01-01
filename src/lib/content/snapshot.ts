import { CONTENT_SCHEMA_VERSION, type PortfolioContent } from "./domain";
import { validateContent } from "./validate";

export interface ContentSnapshot {
  snapshotVersion: 1;
  generation: string;
  revision: string;
  createdAt: string;
  releaseCommit?: string;
  assets: { path: string; bytes: number; sha256?: string }[];
  content: PortfolioContent;
}

export function parseSnapshot(json: string): ContentSnapshot {
  const data: ContentSnapshot = JSON.parse(json);
  if (!data || data.snapshotVersion !== 1 || typeof data.generation !== "string" || !/^v[1-9]\d*$/.test(data.generation)
      || typeof data.revision !== "string" || !data.revision.trim()
      || typeof data.createdAt !== "string" || !Number.isFinite(Date.parse(data.createdAt))
      || new Date(data.createdAt).toISOString() !== data.createdAt
      || (data.releaseCommit !== undefined && !/^[a-f0-9]{40}$/.test(data.releaseCommit))
      || !Array.isArray(data.assets) || data.content?.schemaVersion !== CONTENT_SCHEMA_VERSION) {
    throw new Error("Invalid content snapshot header");
  }
  const seen = new Set<string>();
  const assets = data.assets.map(asset => {
    if (!asset || typeof asset.path !== "string" || !/^\/(?:[\w&@+. -]+\/)*[\w&@+. -]+$/.test(asset.path)
        || asset.path.split("/").some(part => part === "." || part === "..")
        || !/\.(png|jpg|jpeg|webp|svg|avif|gif|pdf|webm|mp4|vtt)$/i.test(asset.path)
        || !Number.isSafeInteger(asset.bytes) || asset.bytes <= 0
        || (asset.sha256 !== undefined && !/^[a-f0-9]{64}$/.test(asset.sha256))
        || seen.has(asset.path.toLowerCase())) throw new Error("Invalid snapshot asset manifest");
    seen.add(asset.path.toLowerCase());
    return { path: asset.path, bytes: asset.bytes, sha256: asset.sha256 };
  });
  return {
    snapshotVersion: 1, generation: data.generation, revision: data.revision, createdAt: data.createdAt,
    releaseCommit: data.releaseCommit, assets, content: validateContent(data.content).content,
  };
}

function ordered(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(ordered);
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return Object.fromEntries(Object.keys(record).sort().map(key => [key, ordered(record[key])]));
  }
  return value;
}

export function serializeSnapshot(snapshot: ContentSnapshot): string {
  return JSON.stringify(ordered(parseSnapshot(JSON.stringify(snapshot))), null, 2) + "\n";
}
