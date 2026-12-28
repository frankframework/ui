import { signal } from '@angular/core';
import { type Meta, type StoryObj } from '@storybook/angular';
import { FfDataGrid, type DataGridCellChange, type DataGridColumn } from '@frankframework/ui-angular';
import { logMessageColumns, logMessages } from '../../../playground-shared/messages';
import { flag } from '../../../storybook-shared/controls';
import { properties, propertyColumns } from '../../../storybook-shared/data';

interface Args {
  dense: boolean;
  loading: boolean;
}

function grid(args: Args, selectionMode: 'none' | 'multiple', start = properties) {
  const rows = signal(start);
  return {
    props: {
      ...args,
      columns: propertyColumns as unknown as DataGridColumn<(typeof properties)[number]>[],
      rows,
      selectionMode,
      change: ({ rowId, column, value }: DataGridCellChange) =>
        rows.update((all) => all.map((r) => (r.id === rowId ? { ...r, [column]: value } : r))),
    },
    template: `<ff-data-grid aria-label="Properties" [columns]="columns" [rows]="rows()" [selectionMode]="selectionMode" [dense]="dense" [loading]="loading"
      [sort]="{ column: 'name', direction: 'ascending' }" (cellChange)="change($event)" />`,
  };
}

const meta: Meta<Args> = {
  title: 'Data display/Data grid',
  component: FfDataGrid,
  argTypes: { dense: flag('Lower rows.'), loading: flag() },
  args: { dense: false, loading: false },
  render: (args) => grid(args, 'none'),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Selectable: Story = { render: (args) => grid(args, 'multiple') };

export const Empty: Story = { render: (args) => grid(args, 'none', []) };

const manyMessages = logMessages(10_000);

export const ResizableColumns: Story = {
  render: () => ({
    props: { columns: [...logMessageColumns], rows: manyMessages.slice(0, 5) },
    template: `<ff-data-grid aria-label="Messages" [columns]="columns" [rows]="rows" [hiddenColumns]="['size']" resizable />`,
  }),
};

export const ManyRows: Story = {
  render: () => ({
    props: { columns: [...logMessageColumns], rows: manyMessages },
    template: `<ff-data-grid aria-label="Messages" [columns]="columns" [rows]="rows" virtual />`,
  }),
};
