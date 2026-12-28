/** A few texts in Dutch, for `?messages=nl`: shows that an app can translate the components. */
export const dutch = {
  selectAll: 'Alles selecteren',
  selectRow: (row: string) => `${row} selecteren`,
  previousPage: 'Vorige pagina',
  nextPage: 'Volgende pagina',
  pageOf: (page: number, pages: number) => `Pagina ${page} van ${pages}`,
  rowsOf: (from: number, to: number, total: number) => `${from}–${to} van ${total}`,
  chooseDate: (label: string) => (label ? `Datum kiezen: ${label}` : 'Datum kiezen'),
  close: 'Sluiten',
  search: 'Zoeken',
  statuses: { healthy: 'Gezond' },
};
