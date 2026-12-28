'use client';

import { useState } from 'react';
import { dataGrid, isComposing } from '@frankframework/ui-styles/internal';

interface CellEditorProps {
  label: string;
  initial: string;
  /** The text to commit, or null to cancel; and if the focus goes back to the cell. */
  onFinish: (text: string | null, refocus: boolean) => void;
}

/** The field in a cell that is edited. Enter or leaving it commits, Escape cancels. */
export function CellEditor({ label, initial, onFinish }: CellEditorProps) {
  // Kept here, so a keystroke renders only this field.
  const [text, setText] = useState(initial);
  return (
    <input
      // eslint-disable-next-line jsx-a11y/no-autofocus -- the user asked to edit this cell
      autoFocus
      aria-label={label}
      className={dataGrid().editor()}
      value={text}
      onChange={(event) => setText(event.target.value)}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (isComposing(event.nativeEvent) || (event.key !== 'Enter' && event.key !== 'Escape')) return;
        event.preventDefault();
        onFinish(event.key === 'Enter' ? text : null, true);
      }}
      onBlur={() => onFinish(text, false)}
    />
  );
}
