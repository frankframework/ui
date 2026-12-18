import { useState } from 'react';
import {
  Button,
  FormField,
  Select,
  Textarea,
  TextInput,
  type ButtonSize,
  type ButtonVariant,
  type SelectOption,
} from '@frankframework/ui-react';

// Keep this page identical to apps/playground-angular: the parity tests compare both.
const variants: { value: ButtonVariant; label: string }[] = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'ghost', label: 'Ghost' },
  { value: 'danger', label: 'Danger' },
  { value: 'danger-outline', label: 'Danger outline' },
];
const sizes: ButtonSize[] = ['sm', 'md', 'lg'];
const ranges: SelectOption[] = [
  { value: '15m', label: 'Last 15 minutes' },
  { value: '1h', label: 'Last hour' },
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days', disabled: true },
];

export function App() {
  const [range, setRange] = useState<string | null>('15m');

  return (
    <main className="flex max-w-[960px] flex-col gap-12 p-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-title-page">Playground · React</h1>
        <p className="text-body text-secondary">
          Every component in every variant and state. The Angular and React playgrounds show the same page, and the
          parity tests compare them pixel by pixel.
        </p>
        <p className="text-body-small text-muted">
          Add <code className="font-mono text-mono-small">?theme=dark</code> or{' '}
          <code className="font-mono text-mono-small">?density=comfortable</code> to the address to switch the theme.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h2 className="font-heading text-title-section">Button</h2>
          <p className="text-body text-secondary">
            Starts an action. The variant shows how important or risky the action is: primary for the main action on a
            screen, secondary and ghost for the rest, danger and danger outline for destructive actions. Three sizes; md
            is the default.
          </p>
        </header>
        <div id="buttons" className="flex w-fit flex-col gap-4 p-1">
          {variants.map((variant) => (
            <div key={variant.value} className="flex items-center gap-3">
              <span className="w-28 text-label text-secondary">{variant.label}</span>
              {sizes.map((size) => (
                <Button key={size} variant={variant.value} size={size}>
                  Button
                </Button>
              ))}
              <Button variant={variant.value} disabled>
                Disabled
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h2 className="font-heading text-title-section">Select</h2>
          <p className="text-body text-secondary">
            Picks one value from a short list. Opens with a click, Enter, Space or the arrow keys; disabled options are
            skipped. Works with Angular forms and as a controlled React component.
          </p>
        </header>
        <div id="selects" className="grid w-[760px] grid-cols-3 gap-4 p-1">
          <div className="flex flex-col gap-1.5">
            <span className="text-label text-secondary">Placeholder</span>
            <Select id="select-placeholder" aria-label="Time range" options={ranges} />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-label text-secondary">Filled</span>
            <Select id="select-filled" aria-label="Time range" options={ranges} value={range} onChange={setRange} />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-label text-secondary">Disabled</span>
            <Select id="select-disabled" aria-label="Time range" options={ranges} value="1h" disabled />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h2 className="font-heading text-title-section">Text fields</h2>
          <p className="text-body text-secondary">
            Text input and textarea inside a form field, with a label, help text and an error message. The field
            connects the label and messages to the control for screen readers. Disabled styling follows the control,
            also when an Angular form disables it.
          </p>
        </header>
        <div id="fields" className="grid w-[760px] grid-cols-3 gap-4 p-1">
          <FormField label="Name" required help="Lowercase letters, numbers and dashes.">
            <TextInput placeholder="my-app" />
          </FormField>
          <FormField label="Name" required error="Use only lowercase letters, numbers and dashes.">
            <TextInput defaultValue="My App" />
          </FormField>
          <FormField label="Name" help="Set when the app was created.">
            <TextInput defaultValue="frank-app" disabled />
          </FormField>
          <FormField label="Change note" help="Shown in the deployment history.">
            <Textarea placeholder="Describe the change…" />
          </FormField>
          <FormField label="Change note" error="Write at least 10 characters.">
            <Textarea defaultValue="abc" />
          </FormField>
          <FormField label="Change note" help="Shown in the deployment history.">
            <Textarea defaultValue="Read-only note" disabled />
          </FormField>
        </div>
      </section>
    </main>
  );
}
