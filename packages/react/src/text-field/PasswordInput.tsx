'use client';

import { useState, type ComponentProps } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { passwordInput } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import { TextInput } from './TextInput.js';

/**
 * A password or token, with a button that shows it. Every native attribute of an input works. Set `autoComplete`:
 * `current-password` to sign in, `new-password` for a new one, `off` for a token.
 *
 * ```tsx
 * <FormField label="Token"><PasswordInput autoComplete="off" value={token} onChange={…} /></FormField>
 * ```
 */
export function PasswordInput({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  const messages = useMessages();
  const [shown, setShown] = useState(false);
  const styles = passwordInput();
  return (
    <div className={styles.root({ class: className })}>
      <TextInput spellCheck="false" autoCapitalize="none" {...props} type={shown ? 'text' : 'password'} />
      <span className={styles.end()}>
        <button
          type="button"
          aria-label={messages.showPassword}
          aria-pressed={shown}
          disabled={props.disabled}
          className={styles.toggle()}
          onClick={() => setShown(!shown)}
        >
          {shown ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      </span>
    </div>
  );
}
