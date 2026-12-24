import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideGlobe, LucideX } from '@lucide/angular';
import { FfIconButton, FfInputGroup, FfTextInput } from '@frankframework/ui-angular';
import { text } from '../../../storybook-shared/controls';

const meta: Meta = {
  title: 'Form controls/Input group',
  component: FfInputGroup,
  decorators: [moduleMetadata({ imports: [FfIconButton, FfInputGroup, FfTextInput, LucideGlobe, LucideX] })],
  argTypes: { start: text('Before the input.'), end: text('After the input.') },
  args: { start: 'https://', end: '/api' },
  render: (args) => ({
    props: args,
    template: `
      <ff-input-group class="w-80">
        <ng-container start>{{ start }}</ng-container>
        <input ff-input aria-label="Address" value="frank.example.org" />
        <ng-container end>{{ end }}</ng-container>
      </ff-input-group>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const WithIcon: Story = {
  render: () => ({
    template: `
      <ff-input-group class="w-80">
        <svg start lucideGlobe aria-hidden="true"></svg>
        <input ff-input aria-label="Host name" placeholder="api.example.org" />
      </ff-input-group>`,
  }),
};

export const WithButton: Story = {
  render: () => ({
    template: `
      <ff-input-group class="w-80">
        <input ff-input aria-label="Branch" value="master" />
        <button end ff-icon-button label="Clear branch" size="sm"><svg lucideX></svg></button>
      </ff-input-group>`,
  }),
};
