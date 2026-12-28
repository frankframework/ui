// A small example of every exported component, for the tests that hold for all of them. They fail when a component is
// exported and not here: add a row.
import { createElement as h } from 'react';
import { fireEvent, render } from '@testing-library/react';
import * as ui from '../dist/index.js';

const nothing = () => undefined;
const options = [{ value: 'test', label: 'Test' }];
const items = [{ id: 'a', label: 'A' }];
const inMenu = (item) =>
  h(ui.DropdownMenu, { trigger: h('button', { type: 'button' }, 'Open'), 'aria-label': 'Menu' }, item);
const inTable = (row) => h(ui.Table, null, h('tbody', null, row));
const inTabs = (tab, panel) =>
  h(ui.Tabs, null, h(ui.TabList, { 'aria-label': 'Tabs' }, tab), panel ?? h(ui.TabPanel, { value: 'a' }, 'Panel'));

/**
 * `props` it needs, `around` what it only works in, `open` true when it is in a menu. `noAttributes`: why the native
 * attributes do not reach an element. `ownProps`: attributes that are a prop of the component.
 */
export const samples = {
  Accordion: { props: { children: h(ui.Disclosure, { title: 'A', value: 'a' }, 'Text') } },
  AppLayout: { props: { sidebar: h(ui.Sidebar, null, h(ui.Search)) } },
  AppLogo: {},
  AppRail: {},
  Avatar: { props: { name: 'Ada Lovelace' } },
  Breadcrumb: { props: { children: h(ui.BreadcrumbItem, null, 'Here') } },
  BreadcrumbItem: { props: { children: 'Here' }, around: (item) => h(ui.Breadcrumb, null, item) },
  Button: {},
  ButtonLink: { props: { href: '#', children: 'Link' } },
  Calendar: { props: { 'aria-label': 'Date' } },
  Card: { props: { title: 'Card' } },
  CheckMark: { props: { value: true } },
  Checkbox: { props: { children: 'Checkbox' } },
  Code: {},
  CodeBlock: { props: { code: '{}' } },
  ComboBox: { props: { 'aria-label': 'Combo box', options } },
  CommandPalette: { props: { commands: items, onAction: nothing, open: true } },
  Container: {},
  ContextMenu: {
    props: { menu: h(ui.MenuItem, { id: 'a' }, 'A'), 'aria-label': 'Menu', children: h('div', null, 'Area') },
    noAttributes: 'the area is the element of the app',
  },
  CopyButton: { props: { value: 'text' } },
  CountBadge: { props: { count: 1, label: 'message' } },
  DataGrid: {
    props: {
      'aria-label': 'Grid',
      columns: [{ key: 'id', label: 'Id' }],
      rows: [{ id: 'a' }],
      selectionMode: 'single',
    },
  },
  DatePicker: { props: { 'aria-label': 'Date' } },
  DateRangePicker: { props: { 'aria-label': 'Period' } },
  DateTimePicker: { props: { 'aria-label': 'At' } },
  Disclosure: { props: { title: 'More' } },
  Divider: {},
  DocumentTabs: { props: { label: 'Files', tabs: items } },
  Drawer: { props: { open: true, title: 'Drawer', onOpenChange: nothing } },
  DropdownMenu: {
    props: { trigger: h('button', { type: 'button' }, 'Open'), 'aria-label': 'Menu', children: null },
    noAttributes: 'the trigger is the element of the app',
  },
  EmptyState: { props: { title: 'Nothing' } },
  EnvChip: { props: { environment: 'test' } },
  EnvStripe: { props: { environment: 'test' } },
  EnvSummary: { props: { environment: 'test', status: 'healthy' } },
  EnvSwitcher: {},
  EnvVersion: { props: { label: 'Frank' } },
  Feed: { props: { 'aria-label': 'Feed', items, itemLabel: (item) => item.label, renderItem: (item) => item.label } },
  FileDropArea: { props: { onFiles: nothing } },
  FileRow: { props: { name: 'a.jar', state: 'valid' } },
  FileTypeTag: {},
  FilterToolbar: {},
  FormField: { props: { label: 'Name', children: h(ui.TextInput) } },
  Grid: {},
  IconButton: { props: { label: 'Settings' } },
  IconButtonLink: { props: { href: '#', label: 'Settings', children: null } },
  InputGroup: { props: { children: h(ui.TextInput, { 'aria-label': 'Path' }) } },
  Kbd: {},
  KeyValue: { props: { label: 'Name' }, around: (row) => h(ui.KeyValueList, null, row) },
  KeyValueList: {},
  Link: { props: { href: '#', children: 'Link' } },
  MenuGroup: { props: { label: 'Group', children: h(ui.MenuItem, { id: 'a' }, 'A') }, around: inMenu, open: true },
  MenuItem: { props: { id: 'a', children: 'A' }, around: inMenu, open: true },
  MenuSeparator: { around: inMenu, open: true },
  MessagesProvider: { props: { messages: {} }, noAttributes: 'it has no element' },
  Modal: { props: { open: true, title: 'Modal', onOpenChange: nothing, footer: null }, ownProps: ['role'] },
  MultiSelect: { props: { 'aria-label': 'Multi', options } },
  NavItem: { props: { href: '#', children: 'Home' } },
  NumberField: { props: { 'aria-label': 'Number' } },
  PageBanner: { props: { title: 'Title' } },
  PageBannerGrouped: { props: { title: 'Title', issues: [] } },
  PageHeader: { props: { title: 'Title' } },
  PageSection: {},
  Pagination: { props: { pageSize: 10, total: 20 } },
  Pane: { props: { side: 'start', label: 'Files' }, around: (pane) => h(ui.PaneLayout, null, pane) },
  PaneHeader: {
    props: { title: 'Files' },
    around: (header) => h(ui.PaneLayout, null, h(ui.Pane, { side: 'start', label: 'Files' }, header)),
  },
  PaneLayout: {},
  PaneMain: {},
  PaneToggle: {
    props: { side: 'start' },
    around: (toggle) => h(ui.PaneLayout, null, h(ui.Pane, { side: 'start', label: 'Files' }), toggle),
  },
  Panel: {},
  PasswordInput: { props: { 'aria-label': 'Token' } },
  Popover: {
    props: { trigger: h('button', { type: 'button' }, 'Open'), 'aria-label': 'Details', children: 'Text' },
    open: true,
  },
  ProgressBar: { props: { label: 'Upload' } },
  ProgressMeter: { props: { label: 'CPU', value: 10 } },
  RadioGroup: { props: { 'aria-label': 'Radios', options } },
  RailItem: { props: { label: 'Home', children: 'H' } },
  ReorderList: { props: { 'aria-label': 'List', items, onReorder: nothing } },
  Search: {},
  SegmentedControl: { props: { 'aria-label': 'Segments', options } },
  Select: { props: { 'aria-label': 'Select', options } },
  Sidebar: {},
  SidebarApp: { props: { name: 'Console' } },
  SidebarBack: { props: { href: '#', children: 'Back' } },
  SidebarDivider: {},
  SidebarNav: {},
  SidebarToggle: { around: (toggle) => h(ui.AppLayout, { sidebar: h(ui.Sidebar) }, toggle) },
  Skeleton: {},
  Slider: { props: { 'aria-label': 'Slider' } },
  Spinner: {},
  SplitView: { props: { label: 'Split', start: null, end: null } },
  Stack: {},
  Stat: { props: { label: 'Messages', value: 1 } },
  StatusBadge: { props: { status: 'healthy' } },
  Stepper: { props: { 'aria-label': 'Steps', steps: items, current: 'a' } },
  Submenu: {
    props: { id: 'more', label: 'More', children: h(ui.MenuItem, { id: 'a' }, 'A') },
    around: inMenu,
    // React Aria puts these under the props of the item; the types do not allow them.
    ownProps: ['aria-haspopup', 'aria-expanded'],
    open: true,
  },
  Tab: { props: { value: 'a', children: 'A' }, around: (tab) => inTabs(tab) },
  TabList: {
    props: { 'aria-label': 'Tabs', children: h(ui.Tab, { value: 'a' }, 'A') },
    around: (list) => h(ui.Tabs, null, list, h(ui.TabPanel, { value: 'a' }, 'Panel')),
  },
  TabPanel: { props: { value: 'a' }, around: (panel) => inTabs(h(ui.Tab, { value: 'a' }, 'A'), panel) },
  Table: {},
  TableCell: { around: (cell) => inTable(h('tr', null, cell)) },
  TableContainer: {},
  TableHeaderCell: { around: (cell) => inTable(h('tr', null, cell)) },
  TableHeaderRow: { around: inTable },
  TableRow: { around: inTable },
  Tabs: { props: { children: null } },
  Tag: {},
  TagGroup: { props: { label: 'Tags', items } },
  TextInput: { props: { 'aria-label': 'Text' } },
  Textarea: { props: { 'aria-label': 'Text' } },
  TimeField: { props: { 'aria-label': 'Time' } },
  Timeline: { props: { children: null } },
  TimelineItem: { props: { title: 'Started' }, around: (item) => h(ui.Timeline, null, item) },
  Toast: { props: { title: 'Saved' } },
  ToastProvider: { noAttributes: 'it has no element of its own' },
  Toggle: { props: { children: 'Toggle' } },
  Toolbar: { props: { 'aria-label': 'Tools' } },
  ToolbarSeparator: { around: (line) => h(ui.Toolbar, { 'aria-label': 'Tools' }, line) },
  Tooltip: { props: { content: 'Hint', children: h('button', { type: 'button' }, 'Button') } },
  Tree: { props: { 'aria-label': 'Tree', items } },
};

/** Renders the example of `name`, with these props too, and gives the page: menus and dialogs are outside the app. */
export function renderSample(name, more) {
  const { props, around = (element) => element, open } = samples[name];
  const { container } = render(around(h(ui[name], { ...props, ...more })));
  if (open) fireEvent.click(container.querySelector('button'));
  return document.body;
}

/** The exported components. */
export const components = Object.keys(ui).filter((name) => /^[A-Z]/.test(name));
