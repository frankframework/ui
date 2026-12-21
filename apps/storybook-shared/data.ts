/** Content shared by the Angular and the React stories, taken from the playgrounds. */

/** Adapters with their pipes, for the tree. */
export const adapterTree = [
  {
    id: 'orders',
    label: 'Orders',
    children: [
      { id: 'orders-receive', label: 'Receive order' },
      { id: 'orders-validate', label: 'Validate order' },
      { id: 'orders-store', label: 'Store order', disabled: true },
    ],
  },
  {
    id: 'invoices',
    label: 'Invoices',
    children: [
      { id: 'invoices-pdf', label: 'Create PDF', children: [{ id: 'invoices-template', label: 'Template' }] },
      { id: 'invoices-send', label: 'Send invoice' },
    ],
  },
  { id: 'archive', label: 'Archive' },
];

/** Tag group: status filters, one of them disabled. */
export const statusFilters = [
  { id: 'healthy', label: 'Healthy' },
  { id: 'attention', label: 'Needs attention' },
  { id: 'failed', label: 'Failed' },
  { id: 'nothing', label: 'Nothing deployed', disabled: true },
];

/** Tag group: removable labels on an adapter. */
export const labels = [
  { id: 'api', label: 'api' },
  { id: 'orders', label: 'orders' },
  { id: 'deprecated', label: 'deprecated' },
  { id: 'internal', label: 'internal' },
];

/** Data grid: a property page. */
export const properties = [
  { id: 'timeout', name: 'jdbc.timeout', value: '30', source: 'Application' },
  { id: 'retries', name: 'http.retries', value: '3', source: 'Environment' },
  { id: 'queue', name: 'jms.queue', value: 'orders.in', source: 'Configuration' },
  { id: 'loglevel', name: 'log.level', value: 'INFO', source: 'Application' },
];

export const propertyColumns = [
  { key: 'name', label: 'Name', sortable: true, kind: 'mono' },
  { key: 'value', label: 'Value', editable: true },
  { key: 'source', label: 'Source', sortable: true, kind: 'muted' },
] as const;

/** Reorder list: the steps of a pipeline. */
export const pipeline = [
  { id: 'validate', label: 'Validate input' },
  { id: 'transform', label: 'Transform to XML' },
  { id: 'enrich', label: 'Enrich customer' },
  { id: 'send', label: 'Send to queue' },
];

/** Command palette: what an app could offer. */
export const paletteCommands = [
  { id: 'adapters', label: 'Go to adapters', group: 'Navigation' },
  { id: 'configurations', label: 'Go to configurations', group: 'Navigation' },
  { id: 'logs', label: 'Go to logs', group: 'Navigation', keywords: ['logging'] },
  { id: 'reload', label: 'Reload configuration', group: 'Actions', shortcut: 'Ctrl+R' },
  { id: 'preferences', label: 'Preferences', group: 'Actions', keywords: ['settings'] },
  { id: 'export', label: 'Export logs', group: 'Actions', disabled: true },
];

/** Feed: recent activity, loaded a few at a time. */
export const activity = [
  { id: 'a1', title: 'Orders 1.4.2 deployed to Test', when: '09:12' },
  { id: 'a2', title: 'Invoices adapter restarted', when: '09:05' },
  { id: 'a3', title: 'Certificate for Acceptance renewed', when: '08:47' },
  { id: 'a4', title: 'Customers 2.0.0 deployed to Production', when: '08:30' },
  { id: 'a5', title: 'Nightly backup finished', when: '03:00' },
  { id: 'a6', title: 'Maintenance window ended', when: '04:00' },
  { id: 'a7', title: 'Payments adapter paused', when: 'Yesterday 17:20' },
  { id: 'a8', title: 'Orders 1.4.1 deployed to Test', when: 'Yesterday 15:02' },
];
