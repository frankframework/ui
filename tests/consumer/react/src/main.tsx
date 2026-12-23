import '@frankframework/ui-styles/fonts.css';
import '@frankframework/ui-styles/ui.css';
import { createRoot } from 'react-dom/client';
import { themeStore } from '@frankframework/ui-styles';
import {
  Button,
  DataGrid,
  FormField,
  MessagesProvider,
  TextInput,
  type DataGridColumn,
} from '@frankframework/ui-react';

const rows = [{ id: '1', name: 'Orders' }];
const columns: DataGridColumn<(typeof rows)[number]>[] = [{ key: 'name', label: 'Name', sortable: true }];

createRoot(document.getElementById('root')!).render(
  <MessagesProvider messages={{ close: 'Sluiten' }}>
    <FormField label="Name">
      <TextInput defaultValue="my-app" />
    </FormField>
    <DataGrid aria-label="Adapters" columns={columns} rows={rows} />
    <Button onClick={() => themeStore().setPreference('dark')}>Dark</Button>
  </MessagesProvider>,
);
