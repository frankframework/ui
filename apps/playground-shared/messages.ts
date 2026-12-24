/** Rows for the grids with many rows in both playgrounds and Storybooks. */
export interface LogMessage {
  id: string;
  received: string;
  adapter: string;
  state: string;
  size: number;
}

const adapters = ['Orders', 'Invoices', 'Customers', 'Shipping'];
const states = ['Done', 'Done', 'Done', 'Error'];

export function logMessages(count: number): LogMessage[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `message-${index + 1}`,
    received: `2026-12-${String(1 + (index % 28)).padStart(2, '0')} ${String(index % 24).padStart(2, '0')}:15`,
    adapter: adapters[index % adapters.length],
    state: states[index % states.length],
    size: 100 + ((index * 37) % 900),
  }));
}

export const logMessageColumns = [
  { key: 'id', label: 'Message', width: 200, sortable: true, kind: 'strong' },
  { key: 'received', label: 'Received', width: 200, sortable: true },
  { key: 'adapter', label: 'Adapter', sortable: true, editable: true },
  { key: 'state', label: 'State', width: 120 },
  { key: 'size', label: 'Size', width: 100, minWidth: 80 },
] as const;
