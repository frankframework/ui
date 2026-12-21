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
