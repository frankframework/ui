import { Component, computed, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  announce,
  FfButton,
  FfCombobox,
  FfCommandPalette,
  FfDataGrid,
  FfDataGridCell,
  FfDatePicker,
  FfFileDropArea,
  FfFormField,
  FfModal,
  FfNumberField,
  FfPagination,
  FfPane,
  FfPaneHeader,
  FfPaneLayout,
  FfPaneMain,
  FfPopoverTrigger,
  FfRadioGroup,
  FfSearch,
  FfSegmentedControl,
  FfSelect,
  FfSlider,
  FfStatusBadge,
  FfToggle,
  type DataGridColumn,
} from '@frankframework/ui-angular';

interface Adapter {
  id: string;
  name: string;
  value: string;
}

const adapters: Adapter[] = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'].map((name, index) => ({
  id: `r${index + 1}`,
  name,
  value: String(index + 1),
}));

/** Components inside each other, and props out of range (`?page=composition`), for tests/parity/composition.spec.ts. */
@Component({
  selector: 'app-root',
  imports: [
    FfButton,
    FfCombobox,
    FfCommandPalette,
    FfDataGrid,
    FfDataGridCell,
    FfDatePicker,
    FfFileDropArea,
    FfFormField,
    FfModal,
    FfNumberField,
    FfPagination,
    FfPane,
    FfPaneHeader,
    FfPaneLayout,
    FfPaneMain,
    FfPopoverTrigger,
    FfRadioGroup,
    FfSearch,
    FfSegmentedControl,
    FfSelect,
    FfSlider,
    FfStatusBadge,
    FfToggle,
    ReactiveFormsModule,
  ],
  templateUrl: './composition.html',
})
export class Composition {
  protected readonly environments = [
    { value: 'test', label: 'Test' },
    { value: 'prod', label: 'Production' },
  ];
  protected readonly columns: DataGridColumn<Adapter>[] = [
    { key: 'name', label: 'Name' },
    { key: 'value', label: 'Value', editable: true },
    { key: 'id', label: 'Actions' },
  ];
  protected readonly commands = [
    { id: 'new', label: 'New adapter', group: 'My group' },
    { id: 'logs', label: 'Show logs', group: 'My group' },
  ];
  protected readonly filtered = signal(false);
  protected readonly rows = computed(() => (this.filtered() ? adapters.slice(0, 2) : adapters));
  protected readonly selected = signal(['r5']);
  protected readonly selectedText = computed(() => [...this.selected()].sort().join(','));
  protected readonly opened = signal('');
  protected readonly edited = signal('');
  protected readonly page = signal(10);
  protected readonly modal = signal(false);
  protected readonly command = signal('');
  protected readonly date = new FormControl<string | null>('2026-12-21');
  protected readonly announce = announce;
}
