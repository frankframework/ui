/**
 * Whether a file fits the `accept` attribute of a file input (".jar,.zip", "image/*", "application/json"), for files
 * that are dropped: the browser only checks those that are picked. No `accept` takes everything, and a file whose type
 * the browser does not know passes a rule about types: nobody can tell.
 */
export function acceptsFile(file: { name: string; type: string }, accept: string | undefined): boolean {
  const rules = (accept ?? '')
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return (
    rules.length === 0 ||
    rules.some((rule) => {
      if (rule.startsWith('.')) return name.endsWith(rule);
      return !type || (rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule);
    })
  );
}
