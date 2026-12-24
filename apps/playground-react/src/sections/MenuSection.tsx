import { useState } from 'react';
import { ChevronDown, Download } from 'lucide-react';
import { Button, DropdownMenu, MenuGroup, MenuItem, MenuSeparator, Submenu } from '@frankframework/ui-react';

export function MenuSection() {
  const [columns, setColumns] = useState(['name', 'state']);
  const [density, setDensity] = useState(['compact']);
  const [last, setLast] = useState('Nothing chosen yet');
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="font-heading text-title-section">Menus with groups, checks and submenus</h2>
        <p className="text-body text-secondary">
          Items under a heading, items that are on or off, a menu inside a menu, and the keys that do the same.
        </p>
      </header>
      <div id="menus" className="flex w-fit items-center gap-3 p-1">
        <DropdownMenu
          trigger={
            <Button variant="secondary">
              File <ChevronDown />
            </Button>
          }
          onAction={setLast}
        >
          <MenuItem id="save" shortcut="Ctrl+S">
            Save
          </MenuItem>
          <Submenu id="export" label="Export as" icon={<Download />}>
            <MenuItem id="csv">CSV</MenuItem>
            <MenuItem id="json">JSON</MenuItem>
          </Submenu>
          <Submenu id="import" label="Import" disabled>
            <MenuItem id="file">File</MenuItem>
          </Submenu>
          <MenuSeparator />
          <MenuItem id="close" shortcut="Ctrl+W">
            Close
          </MenuItem>
        </DropdownMenu>
        <DropdownMenu
          trigger={
            <Button variant="secondary">
              View <ChevronDown />
            </Button>
          }
        >
          <MenuGroup label="Columns" selectionMode="multiple" selected={columns} onSelectedChange={setColumns}>
            <MenuItem id="name" disabled>
              Name
            </MenuItem>
            <MenuItem id="state">State</MenuItem>
            <MenuItem id="version">Version</MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuGroup label="Density" selectionMode="single" selected={density} onSelectedChange={setDensity}>
            <MenuItem id="compact">Compact</MenuItem>
            <MenuItem id="comfortable">Comfortable</MenuItem>
          </MenuGroup>
        </DropdownMenu>
        <p className="text-body text-secondary">
          {last}; {columns.join(', ')}; {density[0]}
        </p>
      </div>
    </section>
  );
}
