import { useState } from 'react';
import { Settings } from 'lucide-react';
import {
  Button,
  Checkbox,
  FormField,
  IconButton,
  RadioGroup,
  Search,
  SegmentedControl,
  Select,
  Textarea,
  TextInput,
  Toggle,
  type ButtonSize,
  type ButtonVariant,
  type IconButtonVariant,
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

const iconVariants: { value: IconButtonVariant; label: string }[] = [
  { value: 'ghost', label: 'Ghost' },
  { value: 'outline', label: 'Outline' },
  { value: 'danger', label: 'Danger' },
  { value: 'primary', label: 'Primary' },
];
const environments: SelectOption[] = [
  { value: 'test', label: 'Test' },
  { value: 'acceptance', label: 'Acceptance' },
  { value: 'production', label: 'Production' },
];
const configModes: SelectOption[] = [
  { value: 'select', label: 'Select configuration' },
  { value: 'upload', label: 'Upload configuration' },
];
const periods: SelectOption[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

export function App() {
  const [range, setRange] = useState<string | null>('15m');
  const [period, setPeriod] = useState<string | null>('day');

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
          <h2 className="font-heading text-title-section">Icon button</h2>
          <p className="text-body text-secondary">
            A button with only an icon, for toolbars and table rows. It has no visible text, so it always gets a label
            for screen readers. Primary is round and meant for one main action, like adding an item.
          </p>
        </header>
        <div id="icon-buttons" className="flex w-fit flex-col gap-4 p-1">
          {iconVariants.map((variant) => (
            <div key={variant.value} className="flex items-center gap-3">
              <span className="w-28 text-label text-secondary">{variant.label}</span>
              <IconButton variant={variant.value} size="sm" label="Settings">
                <Settings />
              </IconButton>
              <IconButton variant={variant.value} label="Settings">
                <Settings />
              </IconButton>
              <IconButton variant={variant.value} label="Settings" disabled>
                <Settings />
              </IconButton>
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
            Text input, textarea and select inside a form field, with a label, help text and an error message. The field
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
          <FormField label="Environment" help="Where the app runs.">
            <Select options={environments} placeholder="Choose an environment" />
          </FormField>
          <FormField label="Environment" required error="Choose an environment.">
            <Select options={environments} placeholder="Choose an environment" />
          </FormField>
          <FormField label="Environment" help="Where the app runs.">
            <Select options={environments} defaultValue="test" disabled />
          </FormField>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h2 className="font-heading text-title-section">Search</h2>
          <p className="text-body text-secondary">
            Filters a list as you type. Once there is text, a clear button appears; Escape clears the text too.
          </p>
        </header>
        <div id="search" className="grid w-[760px] grid-cols-3 gap-4 p-1">
          <Search placeholder="Search applications…" />
          <Search placeholder="Search applications…" defaultValue="frank" />
          <Search placeholder="Search applications…" disabled />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h2 className="font-heading text-title-section">Checkbox, radio and toggle</h2>
          <p className="text-body text-secondary">
            Each is a real checkbox or radio inside its label, so the whole label is clickable and keyboard, forms and
            screen readers work as usual. A toggle applies a setting at once; a checkbox is part of a form that is saved
            later. Radios in a group move with the arrow keys.
          </p>
        </header>
        <div id="choices" className="grid w-[760px] grid-cols-3 gap-4 p-1">
          <div className="flex flex-col gap-2">
            <Checkbox>Unchecked</Checkbox>
            <Checkbox defaultChecked>Checked</Checkbox>
            <Checkbox indeterminate>Indeterminate</Checkbox>
            <Checkbox disabled>Disabled</Checkbox>
            <Checkbox defaultChecked disabled>
              Disabled checked
            </Checkbox>
          </div>
          <div className="flex flex-col gap-4">
            <RadioGroup aria-label="Environment" options={environments} defaultValue="test" />
            <RadioGroup aria-label="Environment" options={environments} defaultValue="test" disabled />
          </div>
          <div className="flex flex-col gap-2">
            <Toggle defaultChecked>Auto-restart</Toggle>
            <Toggle>Notifications</Toggle>
            <Toggle disabled>Disabled</Toggle>
            <Toggle defaultChecked disabled>
              Disabled on
            </Toggle>
          </div>
          <RadioGroup
            className="col-span-3"
            aria-label="Environment"
            orientation="horizontal"
            options={environments}
            defaultValue="acceptance"
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h2 className="font-heading text-title-section">Segmented control</h2>
          <p className="text-body text-secondary">
            Switches between two or three views or modes. It is a radio group underneath, so the arrow keys move the
            selection.
          </p>
        </header>
        <div id="segments" className="flex w-fit flex-col items-start gap-4 p-1">
          <SegmentedControl aria-label="Configuration" options={configModes} defaultValue="select" />
          <SegmentedControl aria-label="Period" options={periods} value={period} onChange={setPeriod} />
        </div>
      </section>
    </main>
  );
}
