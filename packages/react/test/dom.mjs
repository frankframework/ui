// A browser DOM for the component tests. Import it before React.
import { JSDOM } from 'jsdom';

const { window } = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
});

for (const name of Object.getOwnPropertyNames(window)) {
  if (!(name in globalThis)) Object.defineProperty(globalThis, name, { value: window[name], configurable: true });
}
Object.defineProperties(globalThis, {
  window: { value: window, configurable: true },
  navigator: { value: window.navigator, configurable: true },
  AbortController: { value: window.AbortController, configurable: true },
  Event: { value: window.Event, configurable: true },
  FormData: { value: window.FormData, configurable: true },
  localStorage: { value: window.localStorage, configurable: true },
  IS_REACT_ACT_ENVIRONMENT: { value: true, writable: true },
});
// Not in jsdom, and not needed for these tests.
const nothing = () => undefined;
globalThis.ResizeObserver = window.ResizeObserver = class {
  observe = nothing;
  unobserve = nothing;
  disconnect = nothing;
};
window.Element.prototype.scrollIntoView = nothing;
window.Element.prototype.scrollTo = nothing;
