import { signal } from '@angular/core';
import { type Meta, type StoryObj } from '@storybook/angular';
import { FfDataGrid, type DataGridCellChange, type DataGridColumn } from '@frankframework/ui-angular';
import { properties, propertyColumns } from '../../../storybook-shared/data';

function grid(selectionMode: 'none' | 'multiple') {
  const rows = signal(properties);
  return {
    props: {
      columns: propertyColumns as unknown as DataGridColumn<(typeof properties)[number]>[],
      rows,
      selectionMode,
      change: ({ rowId, column, value }: DataGridCellChange) =>
        rows.update((all) => all.map((r) => (r.id === rowId ? { ...r, [column]: value } : r))),
    },
    template: `<ff-data-grid aria-label="Properties" [columns]="columns" [rows]="rows()" [selectionMode]="selectionMode"
      [sort]="{ column: 'name', direction: 'ascending' }" (cellChange)="change($event)" />`,
  };
}

const meta: Meta = {
  title: 'Data display/Data grid',
  component: FfDataGrid,
  render: () => grid('none'),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Selectable: Story = { render: () => grid('multiple') };
