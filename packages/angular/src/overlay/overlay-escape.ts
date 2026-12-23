import type { OverlayRef } from '@angular/cdk/overlay';

/**
 * Escape closes this overlay only. The CDK gives a key to the topmost overlay that listens; with a listener on the
 * element instead, the modal under a popover would take the same Escape and close too. Internal.
 */
export function onOverlayEscape(overlay: OverlayRef, close: () => void): void {
  overlay.keydownEvents().subscribe((event) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    close();
  });
}
