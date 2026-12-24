'use client';

import type { ComponentProps, ReactNode } from 'react';
import { code as codeStyles, codeBlock, kbd } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';
import { CopyButton } from './CopyButton.js';

/** A name, value or command inside a sentence: a native `<code>`. */
export function Code({ className, ...props }: ComponentProps<'code'>) {
  return <code className={codeStyles({ class: className })} {...props} />;
}

/**
 * One key of the keyboard: a native `<kbd>`. A shortcut is one per key.
 *
 * ```tsx
 * <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
 * ```
 */
export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return <kbd className={kbd({ class: className })} {...props} />;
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
    <div className={styles.root({ class: className })} {...props}>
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
