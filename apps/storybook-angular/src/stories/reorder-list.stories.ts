import { signal } from '@angular/core';
import { type Meta, type StoryObj } from '@storybook/angular';
import { FfReorderList } from '@frankframework/ui-angular';
import { pipeline } from '../../../storybook-shared/data';

const meta: Meta = {
  title: 'Data display/Reorder list',
  component: FfReorderList,
  render: () => ({
    props: { items: signal(pipeline) },
    template: `<ff-reorder-list aria-label="Pipeline" class="w-80" [items]="items()" (reorder)="items.set($event)" />`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
