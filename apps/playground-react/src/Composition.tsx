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
  AppLayout,
  AppRail,
  DocumentTabs,
  Sidebar,
  SidebarToggle,
  useToast,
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
  const [asking, setAsking] = useState(false);
  const [submitted, setSubmitted] = useState('');
  const [files, setFiles] = useState(['My adapter.xml', 'Other adapter.xml', 'Locked file.xml', 'Notes.txt']);
  const [file, setFile] = useState('Other adapter.xml');
  const [closing, setClosing] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const toasts = useToast();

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

      <div id="drops">
        <FileDropArea
          accept=".jar"
          multiple
          onFiles={(files) => setOpened(files.map((item) => item.name).join(','))}
          onReject={(files) => setClosing(files.map((item) => item.name).join(','))}
        />
      </div>

      <div id="editor" className="h-40">
        {/* The app decides about a close: it refuses for a locked file, and asks first for the notes. */}
        <DocumentTabs
          label="Open files"
          tabs={files.map((name) => ({ id: name, label: name }))}
          selected={file}
          onSelectedChange={setFile}
          onTabClose={(name) => {
            setClosing(name);
            if (name !== 'Locked file.xml' && name !== 'Notes.txt') setFiles(files.filter((item) => item !== name));
          }}
        >
          <p className="p-3 text-body">{file}</p>
        </DocumentTabs>
        <output id="closing">{closing}</output>
        <Button size="sm" onClick={() => setFiles(files.filter((item) => item !== 'Notes.txt'))}>
          Close the notes
        </Button>
      </div>

      <form
        id="form"
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted('submitted');
          setNameError('Fill in a name');
        }}
      >
        <FormField label="Stage" required error={nameError}>
          <Select options={environments} name="stage" />
        </FormField>
        <FormField label="Instance" required>
          <ComboBox options={environments} name="instance" />
        </FormField>
        <FormField label="Amount" required>
          <NumberField name="amount" />
        </FormField>
        <Button type="submit">Send</Button>
        <output id="submitted">{submitted}</output>
      </form>

      <div id="shell" className="h-60">
        <AppLayout
          rail={
            <AppRail>
              <SidebarToggle />
            </AppRail>
          }
          sidebar={
            <Sidebar>
              <Search aria-label="Search adapters" />
            </Sidebar>
          }
        >
          <p className="p-3 text-body">Page</p>
        </AppLayout>
      </div>

      <Button onClick={() => setAsking(true)}>Remove</Button>
      <Modal
        open={asking}
        onOpenChange={setAsking}
        role="alertdialog"
        title="Remove the adapter?"
        layout="confirm"
        footer={<Button onClick={() => setAsking(false)}>Keep</Button>}
      >
        It cannot be undone.
      </Modal>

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
          <Button variant="secondary" onClick={() => toasts.show({ status: 'error', title: 'Not planned' })}>
            Save
          </Button>
        </div>
      </Modal>
    </main>
  );
}
