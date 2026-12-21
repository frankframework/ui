import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import {
  FfButton,
  FfCard,
  FfCheckMark,
  FfKeyValue,
  FfKeyValueList,
  FfTable,
  FfTableCell,
  FfTableHeaderCell,
  FfTableHeaderRow,
  FfTableRow,
  FfTag,
} from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

interface Args {
  title: string;
  meta: string;
  description: string;
  flush: boolean;
}

const meta: Meta<Args> = {
  title: 'Data display/Card',
  component: FfCard,
  decorators: [
    moduleMetadata({
      imports: [
        FfButton,
        FfCheckMark,
        FfKeyValue,
        FfKeyValueList,
        FfTable,
        FfTableCell,
        FfTableHeaderCell,
        FfTableHeaderRow,
        FfTableRow,
        FfTag,
      ],
    }),
  ],
  argTypes: {
    title: text(),
    meta: text('Small grey text next to the title.'),
    description: text('A line below the title.'),
    flush: flag('Content edge to edge below a line, for a table.'),
  },
  args: { title: 'Versions', meta: 'Updated 9 Oct 2026', description: '', flush: false },
  render: (args) => ({
    props: args,
    template: `
      <ff-card class="w-110" [title]="title" [meta]="meta" [description]="description" [flush]="flush">
        <dl ff-key-value-list>
          <div ff-key-value label="Framework">10.3 <ff-tag tone="success">Latest</ff-tag></div>
          <div ff-key-value label="Configuration">1.1.0</div>
          <div ff-key-value label="Serial number" mono>5E6D546932FB5EB3D3D8</div>
        </dl>
      </ff-card>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const WithAction: Story = {
  args: { title: 'Configuration', meta: '' },
  render: (args) => ({
    props: args,
    template: `
      <ff-card class="w-110" [title]="title" [description]="description">
        <button ff-button variant="secondary" size="sm" card-action>Edit</button>
        <p class="text-body text-secondary">documenten2archief 1.1.0 runs on Test and Acceptance.</p>
        <button ff-button card-footer>Apply configuration</button>
        <button ff-button variant="secondary" card-footer>Manage configurations</button>
      </ff-card>`,
  }),
};

export const Flush: Story = {
  args: { title: 'Secrets', meta: '', description: 'Values per environment.', flush: true },
  render: (args) => ({
    props: args,
    template: `
      <ff-card class="w-160" [title]="title" [description]="description" [flush]="flush">
        <table ff-table>
          <thead>
            <tr ff-header-row>
              <th ff-header-cell>Name</th>
              <th ff-header-cell>Test</th>
              <th ff-header-cell>Acceptance</th>
              <th ff-header-cell>Production</th>
            </tr>
          </thead>
          <tbody>
            <tr ff-row>
              <td ff-cell kind="strong">db-password</td>
              <td ff-cell><ff-check-mark [value]="true" /></td>
              <td ff-cell><ff-check-mark [value]="false" /></td>
              <td ff-cell><ff-check-mark [value]="false" /></td>
            </tr>
            <tr ff-row>
              <td ff-cell kind="strong">api-key</td>
              <td ff-cell><ff-check-mark [value]="true" /></td>
              <td ff-cell><ff-check-mark [value]="true" /></td>
              <td ff-cell><ff-check-mark [value]="false" /></td>
            </tr>
          </tbody>
        </table>
      </ff-card>`,
  }),
};
