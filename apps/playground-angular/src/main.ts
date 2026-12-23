import { provideZonelessChangeDetection, type Type } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideFfMessages } from '@frankframework/ui-angular';
import { dutch } from '../../playground-shared/dutch';
import { App } from './app/app';
import { Composition } from './app/composition';

// ?theme=dark and ?density=comfortable switch the theme (also used by the parity tests).
const params = new URLSearchParams(location.search);
document.documentElement.dataset['theme'] = params.get('theme') ?? 'light';
document.documentElement.dataset['density'] = params.get('density') ?? 'compact';

// ?page=composition shows components inside each other; ?messages=nl translates some of their texts.
const page: Type<unknown> = params.get('page') === 'composition' ? Composition : App;
bootstrapApplication(page, {
  providers: [provideZonelessChangeDetection(), provideFfMessages(params.get('messages') === 'nl' ? dutch : {})],
}).catch((error) => console.error(error));
