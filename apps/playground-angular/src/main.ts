import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';

// ?theme=dark switches the theme (used by the parity tests).
const theme = new URLSearchParams(location.search).get('theme') ?? 'light';
document.documentElement.dataset['theme'] = theme;

bootstrapApplication(App, { providers: [provideZonelessChangeDetection()] }).catch((error) => console.error(error));
