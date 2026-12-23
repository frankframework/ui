'use client';

import { useRef, useState, type DragEvent } from 'react';
import { Check, CloudUpload } from 'lucide-react';
import { fileDropArea, fileExtension, fileRow } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';
import { Button } from '../button/Button.js';
import { FileTypeTag, Tag } from '../status/StatusBadge.js';

export interface FileDropAreaProps extends NativeProps<'div'> {
  /** Default: `large`. `compact` is one row. */
  size?: 'large' | 'compact';
  /** File types the picker offers, like ".jar" or ".pem,.crt". Check dropped files yourself: drops ignore it. */
  accept?: string;
  multiple?: boolean;
  /** Supported types and size, like ".jar · max 50 MB". */
  hint?: string;
  /** Replaces the instruction and turns the area red, like "File type not supported." */
  error?: string | null;
  disabled?: boolean;
  /** Called with the dropped or chosen files. */
  onFiles: (files: File[]) => void;
}

/**
 * Drop a file here, or browse for one. Spec: design-system/components/file-drop-area.md
 * The "browse files" button makes it work with the keyboard too.
 *
 * ```tsx
 * <FileDropArea accept=".jar" hint=".jar · max 50 MB" error={error} onFiles={upload} />
 * ```
 */
export function FileDropArea({
  size = 'large',
  accept,
  multiple = false,
  hint,
  error,
  disabled = false,
  onFiles,
  className,
  ...props
}: FileDropAreaProps) {
  const messages = useMessages();
  const input = useRef<HTMLInputElement>(null);
  // dragenter/dragleave also fire for every child, so count them.
  const depth = useRef(0);
  const [dragOver, setDragOver] = useState(false);
  const styles = fileDropArea({ size, dragOver, invalid: !!error });

  function emit(list: FileList | null) {
    const files = Array.from(list ?? []);
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  }

  // Also when disabled: a drop that nobody cancels makes the browser open the file, and the app is gone.
  const drag = {
    onDragEnter: (event: DragEvent) => {
      event.preventDefault();
      depth.current++;
      setDragOver(!disabled);
    },
    onDragOver: (event: DragEvent) => {
      event.preventDefault();
      if (disabled) event.dataTransfer.dropEffect = 'none';
    },
    onDragLeave: () => {
      depth.current--;
      if (depth.current === 0) setDragOver(false);
    },
    onDrop: (event: DragEvent) => {
      event.preventDefault();
      depth.current = 0;
      setDragOver(false);
      if (!disabled) emit(event.dataTransfer.files);
    },
  };

  return (
    <div className={styles.root({ class: className })} {...props} {...drag}>
      <div className={styles.content()}>
        <span className={styles.chip()} aria-hidden="true">
          <CloudUpload />
        </span>
        <p className={styles.line()} aria-live="polite">
          <span>{error ?? messages.dropFile}</span>
          <button type="button" className={styles.browse()} disabled={disabled} onClick={() => input.current?.click()}>
            {error ? messages.chooseAnotherFile : messages.browseFiles}
          </button>
        </p>
      </div>
      {hint && <p className={styles.hint()}>{hint}</p>}
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(event) => {
          emit(event.target.files);
          // Lets the same file be chosen again.
          event.target.value = '';
        }}
      />
    </div>
  );
}

export interface FileRowProps extends NativeProps<'div'> {
  /** File name; its extension becomes the type tag. */
  name: string;
  /** Size or date, like "24.3 MB" or "Uploaded 7 Aug 2026". */
  meta?: string;
  /** `valid` and `invalid` show a check result; `current` is the file already in place. */
  state: 'valid' | 'invalid' | 'current';
  /** Replaces "Format valid" / "Invalid format". */
  statusLabel?: string;
  /** Default: "Remove", or "Replace" for the current file. */
  actionLabel?: string;
  onAction?: () => void;
}

/** One chosen or uploaded file. Spec: design-system/components/file-row.md */
export function FileRow({ name, meta, state, statusLabel, actionLabel, onAction, className, ...props }: FileRowProps) {
  const messages = useMessages();
  const styles = fileRow({ invalid: state === 'invalid' });
  return (
    <div className={styles.root({ class: className })} {...props}>
      <div className={styles.file()}>
        <FileTypeTag>{fileExtension(name)}</FileTypeTag>
        <div className={styles.info()}>
          <span className={styles.name()}>{name}</span>
          {meta && <span className={styles.meta()}>{meta}</span>}
        </div>
      </div>
      <div className={styles.status()}>
        {state === 'valid' && (
          <Tag tone="success">
            <Check aria-hidden /> {statusLabel ?? messages.fileValid}
          </Tag>
        )}
        {state === 'invalid' && <Tag tone="error">{statusLabel ?? messages.fileInvalid}</Tag>}
        {onAction && (
          <Button variant="ghost" size="sm" onClick={onAction}>
            {actionLabel ?? (state === 'current' ? messages.replaceFile : messages.removeFile)}
          </Button>
        )}
      </div>
    </div>
  );
}
