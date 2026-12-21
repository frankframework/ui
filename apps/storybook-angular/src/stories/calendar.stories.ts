import { type Meta, type StoryObj } from '@storybook/angular';
import { FfCalendar } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Form controls/Calendar',
  component: FfCalendar,
  render: () => ({
    template: `<ff-calendar aria-label="Release date" value="2026-12-21" min="2026-12-03" />`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
