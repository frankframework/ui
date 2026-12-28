// Renders components in jsdom, for the tests next to this file.
import '@angular/compiler';
import './dom.mjs';
import { afterEach, before } from 'node:test';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import * as ui from '../dist/fesm2022/frankframework-ui-angular.mjs';

before(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
afterEach(() => TestBed.resetTestingModule());

/** Renders a template with some state; returns the element and the state. */
export async function render(template, state = {}, providers = []) {
  class Host {
    constructor() {
      Object.assign(this, state);
    }
  }
  // Every component and directive of the package, without the base classes that have no selector.
  const declarations = Object.values(ui).filter((type) => (type?.ɵcmp ?? type?.ɵdir)?.selectors.length);
  const Test = Component({
    selector: 'app-test',
    template,
    imports: [...declarations, FormsModule, ReactiveFormsModule],
  })(Host);
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), ...providers] });
  const fixture = TestBed.createComponent(Test);
  await fixture.whenStable();
  return { element: fixture.nativeElement, fixture, state: fixture.componentInstance };
}

/** Types a text in an input and leaves it. */
export function type(input, text) {
  input.value = text;
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
  input.dispatchEvent(new window.Event('blur'));
}

/** Presses a key on an element. */
export function press(element, key, options = {}) {
  element.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options }));
}

export { TestBed, ui };
