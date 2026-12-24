/** Options for the multi-selects in both playgrounds: enough to make the list scroll. */
export const eventOptions = [
  { value: 'error', label: 'Error' },
  { value: 'exception', label: 'Exception' },
  { value: 'timeout', label: 'Timeout' },
  { value: 'legacy', label: 'Legacy event', disabled: true },
  { value: 'started', label: 'Adapter started' },
  { value: 'stopped', label: 'Adapter stopped' },
  { value: 'opened', label: 'Receiver opened' },
  { value: 'closed', label: 'Receiver closed' },
  { value: 'sent', label: 'Message sent' },
  { value: 'received', label: 'Message received' },
  { value: 'validated', label: 'Message validated' },
  { value: 'rejected', label: 'Message rejected' },
];
