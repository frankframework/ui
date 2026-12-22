import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileCode } from 'lucide-react';
import { DocumentTabs, type DocumentTab } from '@frankframework/ui-react';
import { text } from '../../../storybook-shared/controls';

const names = [
  'Configuration.xml',
  'ArchiveDocuments.xml',
  'DeployableUnit.properties',
  'Stub4testtool.xsl',
  'Schema.xsd',
  'Adapters.xml',
  'Receivers.xml',
  'Senders.xml',
];
const files = (count: number): DocumentTab[] =>
  names.slice(0, count).map((name) => ({
    id: `configurations/Archive/${name}`,
    label: name,
    description: `configurations/Archive/${name}`,
  }));

/** Keeps the open files, so closing a tab removes it and dragging one (or Ctrl+Shift+arrows) reorders them. */
function Editor({ label, count, className }: { label: string; count: number; className: string }) {
  const [open, setOpen] = useState(() => files(count));
  const [selected, setSelected] = useState(open[0]?.id);
  return (
    <DocumentTabs
      label={label}
      className={className}
      tabs={open.map((tab) => ({ ...tab, icon: <FileCode aria-hidden="true" /> }))}
      selected={selected}
      onSelectedChange={setSelected}
      onTabClose={(id) => setOpen((tabs) => tabs.filter((tab) => tab.id !== id))}
      reorderable
      onReorder={(next) => setOpen(next.map(({ id, label, description }) => ({ id, label, description })))}
    >
      <p className="p-3 text-body text-secondary">{selected}</p>
    </DocumentTabs>
  );
}

const meta = {
  title: 'React/Data display/Document tabs',
  component: DocumentTabs,
  argTypes: { label: text('What the tabs are, for screen readers.') },
  args: { label: 'Open files', tabs: [] },
  render: ({ label }) => <Editor label={label} count={3} className="h-60 w-2xl rounded-md border border-default" />,
} satisfies Meta<typeof DocumentTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** More tabs than fit: the strip scrolls (also with the mouse wheel), with a shadow on the side that has more. */
export const Overflow: Story = {
  render: ({ label }) => <Editor label={label} count={8} className="h-60 w-xl rounded-md border border-default" />,
};
