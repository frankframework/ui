import { Dialog, type DialogRef } from '@angular/cdk/dialog';
import { Overlay } from '@angular/cdk/overlay';
import { DOCUMENT } from '@angular/common';
import {
  ApplicationRef,
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  TemplateRef,
  viewChild,
  booleanAttribute,
} from '@angular/core';
import { LucideSearch } from '@lucide/angular';
import {
  commandPalette,
  filterCommands,
  firstCommand,
  flattenCommands,
  isCommandPaletteKey,
  nextCommand,
  type Command,
  hasModifier,
  isComposing,
  domId,
} from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

let nextId = 0;

/**
 * Every action of the app behind one key: Ctrl+K (Cmd+K) opens a dialog with a search field; typing filters the
 * commands, Up and Down move through them (wrapping), Enter or a click runs one, Escape closes and focus goes back.
 * The field is a combobox that keeps focus while the active command is shown with `aria-activedescendant`. Our own
 * code in both frameworks on the shared model in @frankframework/ui-styles (ADR 0003); the CDK dialog.
 *
 * ```html
 * <ff-command-palette [commands]="commands" (action)="run($event.id)" />
 * ```
 */
@Component({
  selector: 'ff-command-palette',
  imports: [LucideSearch],
  // The dialog renders in an overlay; the element itself takes no room.
  host: { class: 'hidden' },
  template: `
    <ng-template #content>
      <div [class]="styles.dialog({ class: panelClass() })">
        <div [class]="styles.search()">
          <svg lucideSearch aria-hidden="true"></svg>
          <input
            #search
            role="combobox"
            [attr.aria-label]="messages().command"
            aria-expanded="true"
            [attr.aria-controls]="id + '-list'"
            aria-autocomplete="list"
            [attr.aria-activedescendant]="activeCommand() ? optionId(activeCommand()!) : null"
            autocomplete="off"
            spellcheck="false"
            [placeholder]="placeholder() ?? messages().commandPlaceholder"
            [class]="styles.input()"
            [value]="query()"
            (input)="onQuery($event)"
            (keydown)="onKeydown($event)"
          />
        </div>
        <div [id]="id + '-list'" role="listbox" [attr.aria-label]="messages().commands" [class]="styles.list()">
          @for (group of groups(); track group.name; let index = $index) {
            <div
              role="group"
              [attr.aria-labelledby]="group.name ? id + '-group-' + index : null"
              [class]="styles.group()"
            >
              @if (group.name) {
                <div [id]="id + '-group-' + index" role="presentation" [class]="styles.groupLabel()">
                  {{ group.name }}
                </div>
              }
              @for (command of group.commands; track command.id) {
                <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
                <div
                  [id]="optionId(command)"
                  role="option"
                  [attr.aria-selected]="command === activeCommand()"
                  [attr.aria-disabled]="command.disabled || null"
                  [class]="styles.option()"
                  (pointermove)="command.disabled || activeId.set(command.id)"
                  (click)="command.disabled || run(command)"
                >
                  {{ command.label }}
                  @if (command.shortcut) {
                    <kbd [class]="styles.shortcut()">{{ command.shortcut }}</kbd>
                  }
                </div>
              }
            </div>
          }
        </div>
        @if (groups().length === 0) {
          <p role="status" [class]="styles.empty()">{{ messages().noCommands }}</p>
        }
      </div>
    </ng-template>
  `,
})
export class FfCommandPalette<T extends Command = Command> {
  readonly commands = input.required<readonly T[]>();
  /** Two-way bindable: `[(open)]`. Ctrl+K or Cmd+K toggles it, unless `shortcut` is false. */
  readonly open = model(false);
  /** Listen for Ctrl+K and Cmd+K on the page. */
  readonly shortcut = input(true, { transform: booleanAttribute });
  /** Default: "Type a command or search". */
  readonly placeholder = input<string>();
  /** Classes of the app for the panel, which win from its own. The element itself shows nothing. */
  readonly panelClass = input('');
  /** A command was chosen; the palette closes. */
  readonly action = output<T>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly id = `ff-command-palette-${nextId++}`;
  protected readonly styles = commandPalette();
  protected readonly query = signal('');
  protected readonly groups = computed(() => filterCommands(this.commands(), this.query()));
  protected readonly flat = computed(() => flattenCommands(this.groups()));
  /** By id: the list can change while the palette is open. Gone from it, the first one is active. */
  protected readonly activeId = signal<string | undefined>(undefined);
  protected readonly active = computed(() => {
    const flat = this.flat();
    const index = flat.findIndex((command) => command.id === this.activeId() && !command.disabled);
    return index < 0 ? firstCommand(flat) : index;
  });
  protected readonly activeCommand = computed((): T | undefined => this.flat()[this.active()]);

  private readonly dialog = inject(Dialog);
  private readonly overlay = inject(Overlay);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly app = inject(ApplicationRef);
  private readonly content = viewChild.required<TemplateRef<unknown>>('content');
  private readonly search = viewChild<ElementRef<HTMLInputElement>>('search');
  private ref: DialogRef | null = null;
  private destroyed = false;

  constructor() {
    effect(() => {
      if (this.open() && !this.ref) this.show();
      if (!this.open() && this.ref) this.ref.close();
    });
    const document = inject(DOCUMENT);
    const onKey = (event: KeyboardEvent) => {
      if (!this.shortcut() || !isCommandPaletteKey(event)) return;
      event.preventDefault();
      this.open.set(!this.open());
    };
    document.addEventListener('keydown', onKey);
    // The CDK keeps a dialog open when its opener goes, and the page inert under it.
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('keydown', onKey);
      this.destroyed = true;
      this.ref?.close();
    });
  }

  protected optionId(command: Command): string {
    return `${this.id}-option-${domId(command.id)}`;
  }

  private show(): void {
    // The search starts empty every time, with the first command active.
    this.query.set('');
    this.activeId.set(undefined);
    const ref = this.dialog.open(this.content(), {
      ariaLabel: this.messages().commandPalette,
      autoFocus: false,
      backdropClass: this.styles.backdrop(),
      positionStrategy: this.overlay.position().global().centerHorizontally().top('15vh'),
    });
    ref.closed.subscribe(() => {
      this.ref = null;
      if (!this.destroyed) this.open.set(false);
    });
    this.ref = ref;
    // Render the dialog now, then type in it.
    this.changeDetector.detectChanges();
    this.search()?.nativeElement.focus();
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.activeId.set(undefined);
  }

  protected run(command: T): void {
    this.open.set(false);
    this.action.emit(command);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (isComposing(event) || hasModifier(event)) return;
    const flat = this.flat();
    const next = nextCommand(event.key, this.active(), flat);
    if (next !== undefined) {
      event.preventDefault();
      this.activeId.set(flat[next].id);
      // Render now (the list is in the CDK overlay, outside this view), so the next key sees the new option.
      this.app.tick();
      document.getElementById(this.optionId(flat[next]))?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      const command = this.activeCommand();
      if (command && !command.disabled) {
        event.preventDefault();
        this.run(command);
      }
    }
  }
}
