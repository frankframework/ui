import { Component, input, signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideFileCode } from '@lucide/angular';
import { FfDocumentTabIcon, FfDocumentTabs, type DocumentTab } from '@frankframework/ui-angular';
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
@Component({
  selector: 'story-editor',
  imports: [FfDocumentTabs, FfDocumentTabIcon, LucideFileCode],
  host: { class: 'contents' },
  template: `
    <ff-document-tabs
      [label]="label()"
      [class]="boxClass()"
      [tabs]="open()"
      [(selected)]="selected"
      (tabClose)="close($event)"
      reorderable
      (reorder)="open.set($event)"
    >
      <ng-template ff-document-tab-icon><svg lucideFileCode aria-hidden="true"></svg></ng-template>
      <p class="p-3 text-body text-secondary">{{ selected() }}</p>
    </ff-document-tabs>
  `,
})
class StoryEditor {
  readonly label = input('Open files');
  readonly count = input(3);
  readonly boxClass = input('');
  protected readonly open = signal<DocumentTab[]>([]);
  protected readonly selected = signal<string | undefined>(undefined);

  ngOnInit(): void {
    this.open.set(files(this.count()));
    this.selected.set(this.open()[0]?.id);
  }

  protected close(id: string): void {
    this.open.update((tabs) => tabs.filter((tab) => tab.id !== id));
  }
}

interface Args {
  label: string;
}

const meta: Meta<Args> = {
  title: 'Data display/Document tabs',
  component: FfDocumentTabs,
  decorators: [moduleMetadata({ imports: [StoryEditor] })],
  argTypes: { label: text('What the tabs are, for screen readers.') },
  args: { label: 'Open files' },
  render: (args) => ({
    props: args,
    template: `<story-editor [label]="label" [count]="3" boxClass="h-60 w-2xl rounded-md border border-default" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

/** More tabs than fit: the strip scrolls (also with the mouse wheel), with a shadow on the side that has more. */
export const Overflow: Story = {
  render: (args) => ({
    props: args,
    template: `<story-editor [label]="label" [count]="8" boxClass="h-60 w-xl rounded-md border border-default" />`,
  }),
};
