import { booleanAttribute, Component, computed, input, output, signal, inject } from '@angular/core';
import { LucideCheck, LucideCloudUpload } from '@lucide/angular';
import { mergeClasses, acceptsFile, fileDropArea, fileExtension, fileRow } from '@frankframework/ui-styles/internal';
import { FfButton } from '../button/button';
import { FfFileTypeTag, FfTag } from '../status/status-badge';
import { FF_MESSAGES } from '../messages/messages';

/**
 * Drop a file here, or browse for one. Spec: design-system/components/file-drop-area.md
 * The "browse files" button makes it work with the keyboard too.
 *
 * ```html
 * <ff-file-drop-area accept=".jar" hint=".jar · max 50 MB" [error]="error()" (files)="upload($event)" />
 * ```
 */
@Component({
  selector: 'ff-file-drop-area',
  imports: [LucideCloudUpload],
  host: {
    '[class]': 'hostClasses()',
    '(dragenter)': 'dragEnter($event)',
    '(dragover)': 'dragOver($event)',
    '(dragleave)': 'dragLeave()',
    '(drop)': 'drop($event)',
  },
  template: `
    <div [class]="styles().content()">
      <span [class]="styles().chip()" aria-hidden="true"><svg lucideCloudUpload></svg></span>
      <p [class]="styles().line()" aria-live="polite">
        <span>{{ shownError() ?? messages().dropFile }}</span>
        <button type="button" [class]="styles().browse()" [disabled]="disabled()" (click)="input.click()">
          {{ shownError() ? messages().chooseAnotherFile : messages().browseFiles }}
        </button>
      </p>
    </div>
    @if (hint()) {
      <p [class]="styles().hint()">{{ hint() }}</p>
    }
    <input #input type="file" hidden [accept]="accept() ?? ''" [multiple]="multiple()" (change)="choose(input)" />
  `,
})
export class FfFileDropArea {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  /** Default: `large`. `compact` is one row. */
  readonly size = input<'large' | 'compact'>('large');
  /**
   * File types to take, like ".jar" or ".pem,.crt"; others are refused with a message. It looks at the name and the
   * type the browser reports, so a server must still check what is in the file.
   */
  readonly accept = input<string>();
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Supported types and size, like ".jar · max 50 MB". */
  readonly hint = input<string>();
  /** Replaces the instruction and turns the area red, like "File type not supported." */
  readonly error = input<string | null>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The dropped or chosen files. */
  readonly files = output<File[]>();
  /** Files that `accept` does not allow, and the others when more than one is dropped without `multiple`. */
  readonly rejected = output<File[]>();

  protected readonly messages = inject(FF_MESSAGES);
  // dragenter/dragleave also fire for every child, so count them.
  private depth = 0;
  private readonly over = signal(false);
  private readonly refused = signal<'fileNotAccepted' | 'oneFileOnly' | undefined>(undefined);
  protected readonly shownError = computed(() => {
    const refused = this.refused();
    return this.error() ?? (refused && this.messages()[refused]);
  });
  protected readonly styles = computed(() =>
    fileDropArea({ size: this.size(), dragOver: this.over(), invalid: !!this.shownError() }),
  );

  // Also when disabled: a drop that nobody cancels makes the browser open the file, and the app is gone.
  protected dragEnter(event: DragEvent): void {
    event.preventDefault();
    this.depth++;
    this.over.set(!this.disabled());
  }

  protected dragOver(event: DragEvent): void {
    event.preventDefault();
    if (this.disabled() && event.dataTransfer) event.dataTransfer.dropEffect = 'none';
  }

  protected dragLeave(): void {
    this.depth--;
    if (this.depth === 0) this.over.set(false);
  }

  protected drop(event: DragEvent): void {
    event.preventDefault();
    this.depth = 0;
    this.over.set(false);
    if (!this.disabled()) this.emit(event.dataTransfer?.files ?? null);
  }

  protected choose(input: HTMLInputElement): void {
    this.emit(input.files);
    // Lets the same file be chosen again.
    input.value = '';
  }

  private emit(list: FileList | null): void {
    const all = Array.from(list ?? []);
    if (!all.length) return;
    const accepted = all.filter((file) => acceptsFile(file, this.accept()));
    const files = this.multiple() ? accepted : accepted.slice(0, 1);
    const others = all.filter((file) => !files.includes(file));
    this.refused.set(accepted.length < all.length ? 'fileNotAccepted' : others.length > 0 ? 'oneFileOnly' : undefined);
    if (others.length) this.rejected.emit(others);
    if (files.length) this.files.emit(files);
  }
}

/**
 * One chosen or uploaded file. Spec: design-system/components/file-row.md
 *
 * ```html
 * <ff-file-row name="app-1.2.0.jar" meta="24.3 MB" state="valid" (action)="remove()" />
 * ```
 */
@Component({
  selector: 'ff-file-row',
  imports: [FfButton, FfFileTypeTag, FfTag, LucideCheck],
  host: { '[class]': 'hostClasses()' },
  template: `
    <div [class]="styles().file()">
      <ff-file-type-tag>{{ extension() }}</ff-file-type-tag>
      <div [class]="styles().info()">
        <span [class]="styles().name()">{{ name() }}</span>
        @if (meta()) {
          <span [class]="styles().meta()">{{ meta() }}</span>
        }
      </div>
    </div>
    <div [class]="styles().status()">
      @if (state() === 'valid') {
        <ff-tag tone="success"
          ><svg lucideCheck aria-hidden="true"></svg> {{ statusLabel() ?? messages().fileValid }}</ff-tag
        >
      } @else if (state() === 'invalid') {
        <ff-tag tone="error">{{ statusLabel() ?? messages().fileInvalid }}</ff-tag>
      }
      @if (actionLabel() !== '') {
        <button ff-button variant="ghost" size="sm" (click)="action.emit()">
          {{ actionLabel() ?? (state() === 'current' ? messages().replaceFile : messages().removeFile) }}
        </button>
      }
    </div>
  `,
})
export class FfFileRow {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  /** File name; its extension becomes the type tag. */
  readonly name = input.required<string>();
  /** Size or date, like "24.3 MB" or "Uploaded 7 Aug 2026". */
  readonly meta = input<string>();
  /** `valid` and `invalid` show a check result; `current` is the file already in place. */
  readonly state = input.required<'valid' | 'invalid' | 'current'>();
  /** Replaces "Format valid" / "Invalid format". */
  readonly statusLabel = input<string>();
  /** Default: "Remove", or "Replace" for the current file. An empty string hides the button. */
  readonly actionLabel = input<string>();
  readonly action = output();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly extension = computed(() => fileExtension(this.name()));
  protected readonly styles = computed(() => fileRow({ invalid: this.state() === 'invalid' }));
}
