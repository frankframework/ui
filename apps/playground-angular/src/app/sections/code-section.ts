import { Component } from '@angular/core';
import { FfCode, FfCodeBlock, FfCopyButton, FfKbd, FfLink } from '@frankframework/ui-angular';
import { command, yaml } from '../../../../playground-shared/code';

@Component({
  selector: 'app-code-section',
  imports: [FfCode, FfCodeBlock, FfCopyButton, FfKbd, FfLink],
  host: { class: 'contents' },
  template: `
    <section class="flex flex-col gap-4">
      <header class="flex flex-col gap-1">
        <h2 class="font-heading text-title-section">Code, keys and links</h2>
        <p class="text-body text-secondary">
          Code in a sentence or in a block, a button that copies, the keys of a shortcut, and links in a text.
        </p>
      </header>
      <div id="code" class="flex w-[640px] flex-col gap-4 p-1">
        <p class="text-body">
          Set <code ff-code>keystoreAlias</code> to the alias of the certificate, or read the
          <a ff-link href="#code">page about certificates</a> and the
          <a ff-link href="https://frankdoc.frankframework.org" external>Frank!Doc</a>.
        </p>
        <p class="text-body">
          This instance is called
          <code ff-code copyable copyLabel="Copy instance">frank-gateway</code>
          in the logs.
        </p>
        <div class="flex items-center gap-1 text-body">
          <kbd ff-kbd>Ctrl</kbd>
          <kbd ff-kbd>Shift</kbd>
          <kbd ff-kbd>P</kbd>
          <span class="ml-4">Client id 7f3a-91</span>
          <ff-copy-button id="copy-client-id" value="7f3a-91" label="Copy client id" size="sm" />
        </div>
        <ff-code-block id="code-titled" title="apisix.yaml" [code]="yaml" />
        <ff-code-block id="code-wrapped" aria-label="Wrapped configuration" [code]="yaml" wrap />
        <ff-code-block id="code-command" aria-label="DNS record" [code]="command" />
        <ff-code-block aria-label="Output" code="Started in 3.2 seconds" hideCopy />
      </div>
    </section>
  `,
})
export class CodeSection {
  protected readonly yaml = yaml;
  protected readonly command = command;
}
