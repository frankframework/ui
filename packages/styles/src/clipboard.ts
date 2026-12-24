/**
 * Copies text, and says whether it worked. `navigator.clipboard` only exists on https and localhost, and our apps also
 * run on plain http inside a company network; there it falls back to the browser's older copy command. That one fills
 * the clipboard from our own `copy` listener, so nothing is selected and focus stays where it is, also in a modal.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Not allowed (a permission, or an iframe): try the older way.
  }
  let copied = false;
  const onCopy = (event: ClipboardEvent) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    event.clipboardData?.setData('text/plain', text);
    copied = !!event.clipboardData;
  };
  document.addEventListener('copy', onCopy, true);
  try {
    document.execCommand('copy');
  } finally {
    document.removeEventListener('copy', onCopy, true);
  }
  return copied;
}

/** Milliseconds a copy button shows its check mark. */
export const copiedDuration = 2000;
