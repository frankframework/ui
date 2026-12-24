/**
 * An app's own id (a file path, "My Adapter") as part of a DOM id. `aria-labelledby` and the like are lists separated
 * by spaces, so an id with a space in it would be read as two.
 */
export function domId(id: string): string {
  return encodeURIComponent(id);
}
