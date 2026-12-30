'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { announce, copiedDuration, copyText } from '@frankframework/ui-styles/internal';
import { IconButton, type IconButtonProps } from '../icon-button/IconButton.js';
import { useMessages } from '../messages/Messages.js';

export interface CopyButtonProps extends Omit<IconButtonProps, 'label' | 'children' | 'value'> {
  /** The text to copy, or a function that gives it at the click. */
  value: string | (() => string);
  /** What it copies, for screen readers, like "Copy client id". Default: "Copy". */
  label?: string;
  /** Called after copying; `false` when the browser did not allow it. */
  onCopied?: (success: boolean) => void;
}

/**
 * Copies a text. The icon turns into a check mark for a moment, and screen readers hear "Copied" (or that it failed).
 * Works on plain http too, where browsers have no clipboard API.
 *
 * ```tsx
 * <CopyButton value={clientId} label="Copy client id" />
 * ```
 */
export function CopyButton({ value, label, onCopied, onClick, ...props }: CopyButtonProps) {
  const messages = useMessages();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const success = await copyText(typeof value === 'function' ? value() : value);
    announce(success ? messages.copied : messages.copyFailed, success ? 'polite' : 'assertive');
    onCopied?.(success);
    clearTimeout(timer.current);
    setCopied(success);
    timer.current = setTimeout(() => setCopied(false), copiedDuration);
  };

  return (
    <IconButton
      {...props}
      label={label ?? messages.copy}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) void copy();
      }}
    >
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
    </IconButton>
  );
}
