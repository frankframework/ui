import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DataGrid, type DataGridColumn, type DataGridProps } from '@frankframework/ui-react';
import { flag } from '../../../storybook-shared/controls';
import { logMessageColumns, logMessages, type LogMessage } from '../../../playground-shared/messages';
import { properties, propertyColumns } from '../../../storybook-shared/data';

type Property = (typeof properties)[number];
const columns = propertyColumns as unknown as DataGridColumn<Property>[];

function Grid(props: DataGridProps<Property>) {
  const [rows, setRows] = useState(props.rows);
  return (
    <DataGrid
      {...props}
      rows={rows}
      onCellChange={(id, column, value) => setRows(rows.map((r) => (r.id === id ? { ...r, [column]: value } : r)))}
    />
  );
}

const meta = {
  title: 'React/Data display/Data grid',
  component: DataGrid,
  argTypes: { dense: flag('Lower rows.'), loading: flag() },
  args: {
    'aria-label': 'Properties',
    columns,
    rows: properties,
    defaultSort: { column: 'name', direction: 'ascending' },
    dense: false,
    loading: false,
  },
  render: (args) => <Grid {...args} />,
} satisfies Meta<typeof DataGrid<Property>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Selectable: Story = { args: { selectionMode: 'multiple' } };

export const Empty: Story = { args: { rows: [] } };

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
