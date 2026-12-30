import { Code, CodeBlock, CopyButton, Kbd, Link } from '@frankframework/ui-react';
import { command, yaml } from '../../../playground-shared/code';

export function CodeSection() {
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="font-heading text-title-section">Code, keys and links</h2>
        <p className="text-body text-secondary">
          Code in a sentence or in a block, a button that copies, the keys of a shortcut, and links in a text.
        </p>
      </header>
      <div id="code" className="flex w-[640px] flex-col gap-4 p-1">
        <p className="text-body">
          Set <Code>keystoreAlias</Code> to the alias of the certificate, or read the{' '}
          <Link href="#code">page about certificates</Link> and the{' '}
          <Link href="https://frankdoc.frankframework.org" external>
            Frank!Doc
          </Link>
          .
        </p>
        <p className="text-body">
          This instance is called{' '}
          <Code copyable copyLabel="Copy instance">
            frank-gateway
          </Code>{' '}
          in the logs.
        </p>
        <div className="flex items-center gap-1 text-body">
          <Kbd>Ctrl</Kbd>
          <Kbd>Shift</Kbd>
          <Kbd>P</Kbd>
          <span className="ml-4">Client id 7f3a-91</span>
          <CopyButton id="copy-client-id" value="7f3a-91" label="Copy client id" size="sm" />
        </div>
        <CodeBlock id="code-titled" title="apisix.yaml" code={yaml} />
        <CodeBlock id="code-wrapped" aria-label="Wrapped configuration" code={yaml} wrap />
        <CodeBlock id="code-command" aria-label="DNS record" code={command} />
        <CodeBlock aria-label="Output" code="Started in 3.2 seconds" hideCopy />
      </div>
    </section>
  );
}
