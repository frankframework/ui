import { type Meta, type StoryObj } from '@storybook/angular';
import { FfTree } from '@frankframework/ui-angular';
import { adapterTree } from '../../../storybook-shared/data';

const meta: Meta = {
  title: 'Data display/Tree',
  component: FfTree,
  render: () => ({
    props: { items: adapterTree, selected: 'orders-validate' },
    template: `<ff-tree aria-label="Adapters" class="w-72" [items]="items" [(selected)]="selected" />`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
