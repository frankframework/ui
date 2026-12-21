import { signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfButton, FfCommandPalette } from '@frankframework/ui-angular';
import { paletteCommands } from '../../../storybook-shared/data';

const meta: Meta = {
  title: 'Menus & dialogs/Command palette',
  component: FfCommandPalette,
  decorators: [moduleMetadata({ imports: [FfButton] })],
  render: () => ({
    props: { commands: paletteCommands, open: signal(false), ran: signal('') },
    template: `<div class="flex items-center gap-3">
      <button ff-button variant="secondary" (click)="open.set(true)">Command palette (Ctrl+K)</button>
      @if (ran()) { <span class="text-body text-secondary">Ran: {{ ran() }}</span> }
      <ff-command-palette [commands]="commands" [open]="open()" (openChange)="open.set($event)" (action)="ran.set($event.label)" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
