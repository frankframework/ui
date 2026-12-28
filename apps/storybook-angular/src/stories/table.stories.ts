import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideTrash } from '@lucide/angular';
import {
  FfButton,
  FfCheckMark,
  FfIconButton,
  FfTable,
  FfTableCell,
  FfTableContainer,
  FfTableHeaderCell,
  FfTableHeaderRow,
  FfTableRow,
  type SortDirection,
} from '@frankframework/ui-angular';
import { flag } from '../../../storybook-shared/controls';

type Environment = 'test' | 'acceptance' | 'production';
/** A value per environment: text, `null` when missing, `undefined` when the environment does not use it. */
interface Secret {
  name: string;
  values: Record<Environment, string | null | undefined>;
}

const environments: { value: Environment; label: string }[] = [
  { value: 'test', label: 'Test' },
  { value: 'acceptance', label: 'Acceptance' },
  { value: 'production', label: 'Production' },
];
const secrets: Secret[] = [
  { name: 'db-password', values: { test: 'x', acceptance: null, production: null } },
  { name: 'api-key', values: { test: 'x', acceptance: 'x', production: null } },
  { name: 'smtp-user', values: { test: 'x', acceptance: 'x', production: 'x' } },
  { name: 'legacy-token', values: { test: 'x', acceptance: null, production: undefined } },
];

/** Check: has a value, cross: missing, dash: not used there. */
function hasValue(secret: Secret, environment: Environment): boolean | null {
  const value = secret.values[environment];
  return value === undefined ? null : value !== null;
}

function sorted(direction: SortDirection | undefined): Secret[] {
  const sign = direction === 'descending' ? -1 : 1;
  return [...secrets].sort((a, b) => a.name.localeCompare(b.name) * sign);
}

/** The secrets table of the playground; `sortable` adds the sort button on the Name column. */
function template(sortable: boolean): string {
  return `
    <table ff-table [dense]="dense">
      <thead>
        <tr ff-header-row expandable>
          <th ff-header-cell ${sortable ? '[(sort)]="sort"' : ''}>Name</th>
          @for (environment of environments; track environment.value) {
            <th ff-header-cell class="w-35">{{ environment.label }}</th>
          }
          <th ff-header-cell class="w-16"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        @for (secret of sorted(sort); track secret.name) {
          <tr ff-row [details]="values" [expandLabel]="'Values of ' + secret.name">
            <td ff-cell kind="strong">{{ secret.name }}</td>
            @for (environment of environments; track environment.value) {
              <td ff-cell>
                <ff-check-mark
                  [value]="hasValue(secret, environment.value)"
                  [label]="hasValue(secret, environment.value) === null ? 'Not used' : undefined"
                />
              </td>
            }
            <td ff-cell kind="actions">
              <button ff-icon-button variant="danger" size="sm" [label]="'Delete ' + secret.name">
                <svg lucideTrash></svg>
              </button>
            </td>
          </tr>
          <ng-template #values>
            <ff-table-container>
              <table ff-table>
                <thead>
                  <tr ff-header-row>
                    <th ff-header-cell class="w-35">Environment</th>
                    <th ff-header-cell>Value</th>
                    <th ff-header-cell><span class="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  @for (environment of environments; track environment.value) {
                    @if (secret.values[environment.value] !== undefined) {
                      <tr ff-row>
                        <td ff-cell kind="strong">{{ environment.label }}</td>
                        @if (secret.values[environment.value] !== null) {
                          <td ff-cell kind="mono">••••••••</td>
                          <td ff-cell kind="actions">
                            <button ff-button variant="secondary" size="sm">Show</button>
                            <button ff-button variant="secondary" size="sm">Edit</button>
                            <button ff-button variant="danger-outline" size="sm">Delete</button>
                          </td>
                        } @else {
                          <td ff-cell kind="muted">— No value set</td>
                          <td ff-cell kind="actions"><button ff-button size="sm">Add</button></td>
                        }
                      </tr>
                    }
                  }
                </tbody>
              </table>
            </ff-table-container>
          </ng-template>
        }
      </tbody>
    </table>`;
}

const meta: Meta<{ dense: boolean }> = {
  title: 'Data display/Table',
  component: FfTable,
  decorators: [
    moduleMetadata({
      imports: [
        FfButton,
        FfCheckMark,
        FfIconButton,
        FfTableCell,
        FfTableContainer,
        FfTableHeaderCell,
        FfTableHeaderRow,
        FfTableRow,
        LucideTrash,
      ],
    }),
  ],
  argTypes: { dense: flag('Lower rows.') },
  args: { dense: false },
  render: (args) => ({
    props: { ...args, environments, hasValue, sorted, sort: undefined },
    template: template(false),
  }),
};

export default meta;
type Story = StoryObj<{ dense: boolean }>;

export const Default: Story = {};

export const Sortable: Story = {
  render: (args) => ({
    props: { ...args, environments, hasValue, sorted, sort: 'ascending' },
    template: template(true),
  }),
};
