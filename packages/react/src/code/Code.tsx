'use client';

import { useImperativeHandle, useRef, type ComponentProps, type ReactNode } from 'react';
import { code as codeStyles, codeBlock, codeCopy, kbd } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';
import { CopyButton } from './CopyButton.js';

export interface CodeProps extends ComponentProps<'code'> {
  /** With a small button that copies the text. */
  copyable?: boolean;
  /** What the button copies, for screen readers, like "Copy client id". Default: "Copy". */
  copyLabel?: string;
}

/**
 * A name, value or command inside a sentence: a native `<code>`. For several lines, use CodeBlock.
 *
 * ```tsx
 * Set <Code>keystoreAlias</Code> to <Code copyable copyLabel="Copy alias">partner-api</Code>.
 * ```
 */
export function Code({ copyable = false, copyLabel, className, children, ref, ...props }: CodeProps) {
  const element = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => element.current!);
  return (
    <code {...props} ref={element} className={codeStyles({ class: className })}>
      {children}
      {copyable && (
        <span className={codeCopy()}>
          {/* The button itself has no text, so this is the code only. */}
          <CopyButton value={() => element.current!.textContent.trim()} label={copyLabel} size="sm" />
        </span>
      )}
    </code>
  );
}

/**
 * One key of the keyboard: a native `<kbd>`. A shortcut is one per key.
 *
 * ```tsx
 * <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
 * ```
 */
export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return <kbd {...props} className={kbd({ class: className })} />;
}

export interface CodeBlockProps extends NativeProps<'div', 'title'> {
  /** The code: what shows, and what the button copies. */
  code: string;
  /** Shown above the code, like a file name. */
  title?: string;
  /** Name of the code for screen readers. Default: the title, or "Code". */
  'aria-label'?: string;
  /** Long lines wrap instead of scrolling. */
  wrap?: boolean;
  /** Without a copy button. */
  hideCopy?: boolean;
  /** The code with colours, from a highlighter of the app. The button still copies `code`. */
  children?: ReactNode;
}

/**
 * Several lines of code or output, or one command to copy. It does not colour the code: pass highlighted code as the
 * children. For code to edit, use an editor.
 *
 * ```tsx
 * <CodeBlock title="apisix.yaml" code={yaml} />
 * ```
 */
export function CodeBlock({
  code,
  title,
  'aria-label': ariaLabel,
  wrap = false,
  hideCopy = false,
  className,
  children,
  ...props
}: CodeBlockProps) {
  const messages = useMessages();
  const styles = codeBlock({ wrap, titled: !!title || hideCopy });
  const copy = !hideCopy && <CopyButton value={code} size="sm" className={styles.copy()} />;
  return (
    <div {...props} className={styles.root({ class: className })}>
      {title && (
        <div className={styles.header()}>
          <span className={styles.title()}>{title}</span>
          {copy}
        </div>
      )}
      <div className={styles.body()}>
        {/* Focusable, so the keyboard can scroll it. */}
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
        <pre role="region" aria-label={ariaLabel ?? title ?? messages.code} tabIndex={0} className={styles.pre()}>
          <code>{children ?? code}</code>
        </pre>
        {!title && copy}
      </div>
    </div>
  );
}
