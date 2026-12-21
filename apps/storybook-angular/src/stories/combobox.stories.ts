import { type Meta, type StoryObj } from '@storybook/angular';
import { FfCombobox, type SelectOption } from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

const applications: SelectOption[] = [
  { value: 'bewaarbrug', label: 'Bewaarbrug' },
  { value: 'documenten2archief', label: 'Documenten2Archief' },
  { value: 'frank-console', label: 'Frank!Console' },
  { value: 'frank-flow', label: 'Frank!Flow' },
  { value: 'ipaas-dat', label: 'iPaaS DAT' },
  { value: 'ladybug', label: 'Ladybug' },
  { value: 'legacy-app', label: 'Legacy app', disabled: true },
  { value: 'zaakbrug', label: 'ZaakBrug' },
];

interface Args {
  placeholder: string;
  value: string | null;
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Form controls/Combobox',
  component: FfCombobox,
  argTypes: {
    placeholder: text(),
    value: { control: 'select', options: [null, ...applications.map((application) => application.value)] },
    disabled: flag(),
  },
  args: { placeholder: 'Search applications…', value: null, disabled: false },
  render: (args) => ({
    props: { ...args, applications },
    template: `<ff-combobox class="w-60" aria-label="Application" [options]="applications" [placeholder]="placeholder" [(value)]="value" [disabled]="disabled" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Disabled: Story = { args: { value: 'ladybug', disabled: true } };
