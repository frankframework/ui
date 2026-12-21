import { signal } from '@angular/core';
import { type Meta, type StoryObj } from '@storybook/angular';
import { FfTagGroup } from '@frankframework/ui-angular';
import { labels, statusFilters } from '../../../storybook-shared/data';

const meta: Meta = {
  title: 'Form controls/Tag group',
  component: FfTagGroup,
  render: () => ({
    props: { items: statusFilters, selected: ['healthy'] },
    template: `<ff-tag-group label="Status" [items]="items" selectionMode="multiple" [(selected)]="selected" />`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Removable: Story = {
  render: () => {
    const items = signal(labels);
    return {
      props: { items, drop: (ids: string[]) => items.update((all) => all.filter((item) => !ids.includes(item.id))) },
      template: `<ff-tag-group label="Labels" [items]="items()" emptyText="No labels" [removable]="true" (remove)="drop($event)" />`,
    };
  },
};
