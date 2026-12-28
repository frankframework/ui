import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Trash } from 'lucide-react';
import {
  Button,
  CheckMark,
  IconButton,
  Table,
  TableCell,
  TableContainer,
  TableHeaderCell,
  TableHeaderRow,
  TableRow,
  type SortDirection,
} from '@frankframework/ui-react';
import { flag } from '../../../storybook-shared/controls';

type Environment = 'test' | 'acceptance' | 'production';
/** A value per environment: text, `null` when missing, `undefined` when the environment does not use it. */
interface Secret {
  name: string;
  values: Record<Environment, string | null | undefined>;
}

const secretEnvironments: { value: Environment; label: string }[] = [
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

/** The details of a secret row: its value per environment. */
function SecretValues({ secret }: { secret: Secret }) {
  return (
    <TableContainer>
      <Table>
        <thead>
          <TableHeaderRow>
            <TableHeaderCell className="w-35">Environment</TableHeaderCell>
            <TableHeaderCell>Value</TableHeaderCell>
            <TableHeaderCell>
              <span className="sr-only">Actions</span>
            </TableHeaderCell>
          </TableHeaderRow>
        </thead>
        <tbody>
          {secretEnvironments
            .filter((environment) => secret.values[environment.value] !== undefined)
            .map((environment) => (
              <TableRow key={environment.value}>
                <TableCell kind="strong">{environment.label}</TableCell>
                {secret.values[environment.value] !== null ? (
                  <>
                    <TableCell kind="mono">••••••••</TableCell>
                    <TableCell kind="actions">
                      <Button variant="secondary" size="sm">
                        Edit
                      </Button>
                    </TableCell>
                  </>
                ) : (
                  <>
                    <TableCell kind="muted">— No value set</TableCell>
                    <TableCell kind="actions">
                      <Button size="sm">Add</Button>
                    </TableCell>
                  </>
                )}
              </TableRow>
            ))}
        </tbody>
      </Table>
    </TableContainer>
  );
}

/** Secrets per environment; open a row for its values, sort by name. */
function Secrets({ sortable = false, dense }: { sortable?: boolean; dense?: boolean }) {
  const [sort, setSort] = useState<SortDirection>('ascending');
  const shown = sortable
    ? [...secrets].sort((a, b) => a.name.localeCompare(b.name) * (sort === 'descending' ? -1 : 1))
    : secrets;
  return (
    <TableContainer>
      <Table dense={dense}>
        <thead>
          <TableHeaderRow expandable>
            <TableHeaderCell sort={sortable ? sort : undefined} onSortChange={sortable ? setSort : undefined}>
              Name
            </TableHeaderCell>
            {secretEnvironments.map((environment) => (
              <TableHeaderCell key={environment.value} className="w-35">
                {environment.label}
              </TableHeaderCell>
            ))}
            <TableHeaderCell className="w-16">
              <span className="sr-only">Actions</span>
            </TableHeaderCell>
          </TableHeaderRow>
        </thead>
        <tbody>
          {shown.map((secret) => (
            <TableRow
              key={secret.name}
              details={<SecretValues secret={secret} />}
              expandLabel={`Values of ${secret.name}`}
            >
              <TableCell kind="strong">{secret.name}</TableCell>
              {secretEnvironments.map((environment) => (
                <TableCell key={environment.value}>
                  <CheckMark
                    value={hasValue(secret, environment.value)}
                    label={hasValue(secret, environment.value) === null ? 'Not used' : undefined}
                  />
                </TableCell>
              ))}
              <TableCell kind="actions">
                <IconButton variant="danger" size="sm" label={`Delete ${secret.name}`}>
                  <Trash />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </TableContainer>
  );
}

const meta: Meta<typeof Table> = {
  title: 'React/Data display/Table',
  component: Table,
  argTypes: { dense: flag('Lower rows.') },
  args: { dense: false },
};

export default meta;
type Story = StoryObj<typeof Table>;

export const Default: Story = { render: ({ dense }) => <Secrets dense={dense} /> };

export const Sortable: Story = { render: ({ dense }) => <Secrets sortable dense={dense} /> };
