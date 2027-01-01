import type { ContentProvider } from "./domain";
import { localContent } from "./local";
import { validateContent } from "./validate";

export function loadPublishedContent(provider: ContentProvider = localContent) {
  let data: unknown;
  try {
    data = provider();
  } catch (cause) {
    throw new Error("Published content provider failed", { cause });
  }
  return validateContent(data);
}
