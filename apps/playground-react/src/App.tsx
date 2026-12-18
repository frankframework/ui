import { useState } from 'react';
import { Button, Select, type ButtonSize, type ButtonVariant, type SelectOption } from '@frankframework/ui-react';

// Keep this page identical to apps/playground-angular: the parity tests compare both.
const variants: ButtonVariant[] = ['primary', 'secondary', 'ghost', 'danger', 'danger-outline'];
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
    <main className="flex flex-col gap-8 p-8">
      {/* h-[1.5em]: whole-pixel height in both densities (24px → 36, 32px → 48). React Aria rounds popover positions and the CDK does not, so a sub-pixel trigger would make the parity screenshots differ. */}
      <h1 className="h-[1.5em] text-title-page">Playground · React</h1>

      <section id="buttons" className="flex w-fit flex-col gap-4 p-1">
        {variants.map((variant) => (
          <div key={variant} className="flex items-center gap-3">
            {sizes.map((size) => (
              <Button key={size} variant={variant} size={size}>
                Button
              </Button>
            ))}
            <Button variant={variant} disabled>
              Disabled
            </Button>
          </div>
        ))}
      </section>

      <section id="selects" className="grid w-[760px] grid-cols-3 gap-4 p-1">
        <Select id="select-placeholder" aria-label="Time range" options={ranges} />
        <Select id="select-filled" aria-label="Time range" options={ranges} value={range} onChange={setRange} />
        <Select id="select-disabled" aria-label="Time range" options={ranges} value="1h" disabled />
      </section>
    </main>
  );
}
