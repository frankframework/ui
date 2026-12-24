import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DataGrid, type DataGridColumn } from '@frankframework/ui-react';
import { logMessageColumns, logMessages, type LogMessage } from '../../../playground-shared/messages';
import { properties, propertyColumns } from '../../../storybook-shared/data';

type Property = (typeof properties)[number];
const columns = propertyColumns as unknown as DataGridColumn<Property>[];

function Grid({ selectionMode }: { selectionMode: 'none' | 'multiple' }) {
  const [rows, setRows] = useState(properties);
  return (
    <DataGrid
      aria-label="Properties"
      columns={columns}
      rows={rows}
      selectionMode={selectionMode}
      defaultSort={{ column: 'name', direction: 'ascending' }}
      onCellChange={(id, column, value) => setRows(rows.map((r) => (r.id === id ? { ...r, [column]: value } : r)))}
    />
  );
}

const meta = {
  title: 'React/Data display/Data grid',
  component: Grid,
  args: { selectionMode: 'none' },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Selectable: Story = { args: { selectionMode: 'multiple' } };

const messageColumns: DataGridColumn<LogMessage>[] = [...logMessageColumns];
const manyMessages = logMessages(10_000);

export const ResizableColumns: Story = {
  render: () => (
    <DataGrid
      aria-label="Messages"
      columns={messageColumns}
      rows={manyMessages.slice(0, 5)}
      hiddenColumns={['size']}
      resizable
    />
  ),
};

export const ManyRows: Story = {
  render: () => <DataGrid aria-label="Messages" columns={messageColumns} rows={manyMessages} virtual />,
};
