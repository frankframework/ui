import { useState } from 'react';
import {
  Button,
  ComboBox,
  CommandPalette,
  DataGrid,
  DatePicker,
  FileDropArea,
  FormField,
  Modal,
  NumberField,
  Pagination,
  Pane,
  PaneHeader,
  PaneLayout,
  PaneMain,
  Popover,
  RadioGroup,
  Search,
  SegmentedControl,
  Select,
  Slider,
  StatusBadge,
  Toggle,
  announce,
  type DataGridColumn,
} from '@frankframework/ui-react';

interface Adapter {
  id: string;
  name: string;
  value: string;
}

const adapters: Adapter[] = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'].map((name, index) => ({
  id: `r${index + 1}`,
  name,
  value: String(index + 1),
}));
const environments = [
  { value: 'test', label: 'Test' },
  { value: 'prod', label: 'Production' },
];

/** Components inside each other, and props out of range (`?page=composition`), for tests/parity/composition.spec.ts. */
export function Composition() {
  const [filtered, setFiltered] = useState(false);
  const [selected, setSelected] = useState(['r5']);
  const [opened, setOpened] = useState('');
  const [edited, setEdited] = useState('');
  const [page, setPage] = useState(10);
  const [modal, setModal] = useState(false);
  const [date, setDate] = useState<string | null>('2026-12-21');
  const [command, setCommand] = useState('');

  const columns: DataGridColumn<Adapter>[] = [
    { key: 'name', label: 'Name' },
    { key: 'value', label: 'Value', editable: true },
    {
      key: 'id',
      label: 'Actions',
      render: (row) => (
        <Button size="sm" variant="secondary" onClick={() => setOpened(row.name)}>
          Open {row.name}
        </Button>
      ),
    },
  ];

  return (
    <main id="buttons" className="flex w-[900px] flex-col gap-8 p-6">
      <div id="fields" className="grid grid-cols-2 gap-4">
        <FormField label="Find" help="By name">
          <Search />
        </FormField>
        <FormField label="Threads" help="Per adapter" error="Too many">
          <Slider defaultValue={30} />
        </FormField>
        <FormField label="Target" required>
          <RadioGroup options={environments} defaultValue="prod" />
        </FormField>
        <FormField label="View" help="Applies at once">
          <SegmentedControl options={environments} defaultValue="test" />
        </FormField>
        <FormField label="Replicas">
          <NumberField defaultValue={2} />
        </FormField>
      </div>

      <div id="grid" className="flex flex-col gap-2">
        <Toggle checked={filtered} onChange={(event) => setFiltered(event.target.checked)}>
          Only the first two
        </Toggle>
        <DataGrid
          aria-label="Adapters"
          columns={columns}
          rows={filtered ? adapters.slice(0, 2) : adapters}
          selectionMode="multiple"
          selected={selected}
          onSelectedChange={setSelected}
          onCellChange={(row, _, value) => setEdited(`${row}: ${value}`)}
        />
        <output id="selected">{[...selected].sort().join(',')}</output>
        <output id="opened">{opened}</output>
        <output id="edited">{edited}</output>
      </div>

      <div id="pages">
        <Pagination page={page} onPageChange={setPage} pageSize={10} total={25} />
      </div>

      <div id="files">
        <FileDropArea disabled onFiles={() => setOpened('file')} />
      </div>

      <div id="panes" className="h-40">
        <PaneLayout storageKey="composition" className="h-full">
          <Pane side="start" label="Adapters" max={300}>
            <PaneHeader title="Adapters" />
          </Pane>
          <PaneMain>
            <p className="p-3 text-body">Canvas</p>
          </PaneMain>
        </PaneLayout>
      </div>

      <div id="palette">
        <CommandPalette
          commands={[
            { id: 'new', label: 'New adapter', group: 'My group' },
            { id: 'logs', label: 'Show logs', group: 'My group' },
          ]}
          onAction={({ id }) => setCommand(id)}
        />
        <output id="command">{command}</output>
        <StatusBadge status="healthy" />
      </div>

      <Button onClick={() => setModal(true)}>Plan</Button>
      <output id="date">{date ?? 'none'}</output>
      <Modal open={modal} onOpenChange={setModal} title="Plan a restart" footer={null}>
        <div className="flex flex-col gap-4">
          <FormField label="Start date">
            <DatePicker value={date} onChange={setDate} max="2027-12-31" />
          </FormField>
          <FormField label="Environment">
            <Select options={environments} />
          </FormField>
          <FormField label="Application">
            <ComboBox options={environments} />
          </FormField>
          <Popover aria-label="Restart details" trigger={<Button variant="secondary">Details</Button>}>
            <p className="text-body">About a minute.</p>
          </Popover>
          <Button variant="secondary" onClick={() => announce('Saved')}>
            Announce
          </Button>
        </div>
      </Modal>
    </main>
  );
}
