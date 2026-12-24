import { Globe, X } from 'lucide-react';
import { FormField, IconButton, InputGroup, PasswordInput, TextInput } from '@frankframework/ui-react';

export function InputGroupSection() {
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="font-heading text-title-section">Input group and password</h2>
        <p className="text-body text-secondary">
          A text input with an icon, a unit or a button inside its box, and a password that can be shown.
        </p>
      </header>
      <div id="input-groups" className="grid w-[760px] grid-cols-3 gap-4 p-1">
        <FormField label="Host name">
          <InputGroup start={<Globe aria-hidden="true" />}>
            <TextInput placeholder="api.example.org" />
          </InputGroup>
        </FormField>
        <FormField label="Address">
          <InputGroup start="https://" end="/api">
            <TextInput defaultValue="frank.example.org" />
          </InputGroup>
        </FormField>
        <FormField label="Branch">
          <InputGroup
            end={
              <IconButton label="Clear branch" size="sm">
                <X />
              </IconButton>
            }
          >
            <TextInput defaultValue="master" />
          </InputGroup>
        </FormField>
        <FormField label="Timeout in ms" error="Use a number.">
          <InputGroup end="ms">
            <TextInput defaultValue="soon" />
          </InputGroup>
        </FormField>
        <FormField label="Memory in GB">
          <InputGroup end="GB">
            <TextInput defaultValue="4" disabled />
          </InputGroup>
        </FormField>
        <FormField label="Password" help="At least 12 characters.">
          <PasswordInput autoComplete="new-password" defaultValue="correct horse" />
        </FormField>
        <FormField label="Token" error="This token has expired.">
          <PasswordInput autoComplete="off" />
        </FormField>
        <FormField label="Old password">
          <PasswordInput autoComplete="off" defaultValue="secret" disabled />
        </FormField>
      </div>
    </section>
  );
}
