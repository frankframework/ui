// Server rendering: nothing touches the browser while it renders.
import '@angular/compiler';
import '@angular/platform-server/init';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import * as ui from '../dist/fesm2022/frankframework-ui-angular.mjs';

test('components render on a server', async () => {
  const App = Component({
    selector: 'app-root',
    imports: [
      ui.FfAppLayout,
      ui.FfCalendar,
      ui.FfDataGrid,
      ui.FfDatePicker,
      ui.FfNumberField,
      ui.FfPane,
      ui.FfPaneLayout,
      ui.FfSelect,
      ui.FfSlider,
      ui.FfToaster,
      ui.FfTree,
    ],
    template: `
      <ff-app-layout>Page</ff-app-layout>
      <ff-calendar aria-label="Calendar" />
      <ff-data-grid aria-label="Grid" [columns]="columns" [rows]="rows" />
      <ff-date-picker aria-label="Date" value="2026-12-21" />
      <ff-number-field aria-label="Number" [value]="3" />
      <ff-pane-layout storageKey="app"><ff-pane side="start" label="Files" /></ff-pane-layout>
      <ff-select aria-label="Select" [options]="[]" />
      <ff-slider aria-label="Slider" />
      <ff-toaster />
      <ff-tree aria-label="Tree" [items]="tree" />
    `,
  })(
    class {
      columns = [{ key: 'id', label: 'Id' }];
      rows = [{ id: 'row' }];
      tree = [{ id: 'a', label: 'Leaf' }];
    },
  );
  const providers = [provideZonelessChangeDetection(), provideServerRendering()];
  const html = await renderApplication((context) => bootstrapApplication(App, { providers }, context), {
    document: '<app-root></app-root>',
  });
  for (const text of ['row', 'Leaf', 'Files', 'Select an option']) assert.match(html, new RegExp(text));
});
