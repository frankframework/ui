import { useState } from 'react';
import { Columns3 } from 'lucide-react';
import {
  Button,
  DataGrid,
  DropdownMenu,
  MenuGroup,
  MenuItem,
  type DataGridColumn,
  type GridColumnWidths,
} from '@frankframework/ui-react';
import { logMessageColumns, logMessages, type LogMessage } from '../../../playground-shared/messages';

const columns: DataGridColumn<LogMessage>[] = [...logMessageColumns];
const keys = columns.map(({ key }) => key as string);
const few = logMessages(3);
const many = logMessages(10_000);

export function LargeGridSection() {
  const [hidden, setHidden] = useState(['size']);
  const [widths, setWidths] = useState<GridColumnWidths>({});
  const [rows, setRows] = useState(many);
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="font-heading text-title-section">Data grid: columns and many rows</h2>
        <p className="text-body text-secondary">
          Columns get a width by dragging or with Shift and the arrow keys, and a menu chooses which ones show. The
          second grid has 10,000 rows and renders the ones on the screen.
        </p>
      </header>
      <div id="grid-columns" className="flex w-[860px] flex-col items-start gap-3 p-1">
        <DropdownMenu
          trigger={
            <Button variant="secondary">
              <Columns3 /> Columns
            </Button>
          }
        >
          <MenuGroup
            label="Show"
            selectionMode="multiple"
            selected={keys.filter((key) => !hidden.includes(key))}
            onSelectedChange={(shown) => setHidden(keys.filter((key) => !shown.includes(key)))}
          >
            {columns.map(({ key, label }) => (
              <MenuItem key={key} id={key} disabled={key === 'id'}>
                {label}
              </MenuItem>
            ))}
          </MenuGroup>
        </DropdownMenu>
        <DataGrid
          aria-label="Latest messages"
          columns={columns}
          rows={few}
          hiddenColumns={hidden}
          resizable
          columnWidths={widths}
          onColumnWidthsChange={setWidths}
          className="w-full"
        />
      </div>
      <div id="virtual-grid" className="w-[860px] p-1">
        <DataGrid
          aria-label="All messages"
          columns={columns}
          rows={rows}
          virtual
          selectionMode="multiple"
          className="max-h-80"
          onCellChange={(id, column, value) =>
            setRows(rows.map((row) => (row.id === id ? { ...row, [column]: value } : row)))
          }
        />
      </div>
    </section>
  );
}
