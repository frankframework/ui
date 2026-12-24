import { Component } from '@angular/core';
import { LucideGlobe, LucideX } from '@lucide/angular';
import { FfFormField, FfIconButton, FfInputGroup, FfPasswordInput, FfTextInput } from '@frankframework/ui-angular';

@Component({
  selector: 'app-input-group-section',
  imports: [FfFormField, FfIconButton, FfInputGroup, FfPasswordInput, FfTextInput, LucideGlobe, LucideX],
  host: { class: 'contents' },
  template: `
    <section class="flex flex-col gap-4">
      <header class="flex flex-col gap-1">
        <h2 class="font-heading text-title-section">Input group and password</h2>
        <p class="text-body text-secondary">
          A text input with an icon, a unit or a button inside its box, and a password that can be shown.
        </p>
      </header>
      <div id="input-groups" class="grid w-[760px] grid-cols-3 gap-4 p-1">
        <ff-form-field label="Host name">
          <ff-input-group>
            <svg start lucideGlobe aria-hidden="true"></svg>
            <input ff-input placeholder="api.example.org" />
          </ff-input-group>
        </ff-form-field>
        <ff-form-field label="Address">
          <ff-input-group>
            <ng-container start>https://</ng-container>
            <input ff-input value="frank.example.org" />
            <ng-container end>/api</ng-container>
          </ff-input-group>
        </ff-form-field>
        <ff-form-field label="Branch">
          <ff-input-group>
            <input ff-input value="master" />
            <button end ff-icon-button label="Clear branch" size="sm"><svg lucideX></svg></button>
          </ff-input-group>
        </ff-form-field>
        <ff-form-field label="Timeout in ms" error="Use a number.">
          <ff-input-group>
            <input ff-input value="soon" />
            <ng-container end>ms</ng-container>
          </ff-input-group>
        </ff-form-field>
        <ff-form-field label="Memory in GB">
          <ff-input-group>
            <input ff-input value="4" disabled />
            <ng-container end>GB</ng-container>
          </ff-input-group>
        </ff-form-field>
        <ff-form-field label="Password" help="At least 12 characters.">
          <ff-password-input autocomplete="new-password" value="correct horse" />
        </ff-form-field>
        <ff-form-field label="Token" error="This token has expired.">
          <ff-password-input autocomplete="off" />
        </ff-form-field>
        <ff-form-field label="Old password">
          <ff-password-input autocomplete="off" value="secret" disabled />
        </ff-form-field>
      </div>
    </section>
  `,
})
export class InputGroupSection {}
