import { button, type ButtonSize, type ButtonVariant } from '@frankframework/ui-styles';
import { LitElement, html, unsafeCSS } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import shadowCss from './shadow.css?inline';

/**
 * Option B spike: the Button as a web component, built once and used from Angular and React.
 * Same recipe as the native components; the classes live on a <button> inside the shadow root.
 */
@customElement('ff-button')
export class FfButton extends LitElement {
  static override styles = unsafeCSS(shadowCss);
  /** Lets a type="submit" button inside the shadow root submit the form outside it. */
  static formAssociated = true;
  private readonly internals = this.attachInternals();

  @property() variant: ButtonVariant = 'primary';
  @property() size: ButtonSize = 'md';
  @property() type: 'button' | 'submit' = 'button';
  @property({ type: Boolean, reflect: true }) disabled = false;

  override render() {
    return html`<button
      part="button"
      class=${button({ variant: this.variant, size: this.size })}
      type="button"
      ?disabled=${this.disabled}
      @click=${this.onClick}
    >
      <slot></slot>
    </button>`;
  }

  private onClick() {
    // A native submit button in the shadow root does not reach the outer form: do it by hand.
    if (this.type === 'submit') this.internals.form?.requestSubmit();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ff-button': FfButton;
  }
}
