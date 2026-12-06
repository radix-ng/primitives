# Autocomplete — Command palette

> One example from the [Autocomplete](../components/autocomplete.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

An always-open, inline autocomplete (no popup — the `List` is rendered directly) inside a `Dialog`.
`autoHighlight="always"` keeps the first match highlighted; selecting a command closes the dialog
(the autocomplete's `open` is shared with the dialog via `[(open)]`).

```typescript
import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChild } from '@angular/core';
import {
    RdxAutocompleteEmpty,
    RdxAutocompleteGroup,
    RdxAutocompleteGroupLabel,
    RdxAutocompleteInput,
    RdxAutocompleteItem,
    RdxAutocompleteList,
    RdxAutocompleteRoot
} from '@radix-ng/primitives/autocomplete';
import {
    RdxDialogBackdrop,
    RdxDialogPopup,
    RdxDialogPortal,
    RdxDialogRoot,
    RdxDialogTrigger
} from '@radix-ng/primitives/dialog';

interface Item {
    value: string;
    label: string;
}

interface Group {
    value: string;
    items: Item[];
}

/**
 * Command palette: an always-open, inline autocomplete (no popup) inside a `Dialog`. `autoHighlight`
 * keeps the first match highlighted; selecting a command closes the dialog (the autocomplete sets
 * `open` to `false`, which is shared with the dialog via `[(open)]`).
 */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'autocomplete-command-palette',
    imports: [
        RdxDialogRoot,
        RdxDialogTrigger,
        RdxDialogPortal,
        RdxDialogBackdrop,
        RdxDialogPopup,
        RdxAutocompleteRoot,
        RdxAutocompleteInput,
        RdxAutocompleteList,
        RdxAutocompleteItem,
        RdxAutocompleteGroup,
        RdxAutocompleteGroupLabel,
        RdxAutocompleteEmpty
    ],
    template: `
        <div [(open)]="open" (onOpenChangeComplete)="focusSearchAfterOpen($event)" rdxDialogRoot>
            <button class="demo-button demo-button-outline h-8 px-3" rdxDialogTrigger>Open command palette</button>

            <ng-template rdxDialogPortal>
                <div
                    class="bg-foreground/50 data-[open]:animate-dialog-overlay-in data-[closed]:animate-dialog-overlay-out fixed inset-0 z-50"
                    rdxDialogBackdrop
                ></div>

                <div class="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 pt-[12vh]">
                    <div
                        class="demo-popup relative flex w-[92vw] max-w-lg flex-col overflow-hidden p-0 focus:outline-none"
                        [initialFocus]="cmdInput"
                        rdxDialogPopup
                        aria-label="Command palette"
                    >
                        <div [(open)]="open" autoHighlight="always" rdxAutocompleteRoot>
                            <input
                                class="demo-input h-10 w-full shrink-0 border-x-0 border-t-0 px-3"
                                #cmdInput
                                rdxAutocompleteInput
                                placeholder="Search for apps and commands…"
                                aria-label="Command"
                            />

                            <div
                                class="max-h-80 scroll-py-1 overflow-y-auto overscroll-contain py-1"
                                rdxAutocompleteList
                                aria-label="Commands"
                            >
                                @for (group of groups; track group.value) {
                                    <div class="pb-2 last:pb-0" rdxAutocompleteGroup>
                                        <div
                                            class="text-muted-foreground px-3 py-2 text-sm leading-4 select-none"
                                            rdxAutocompleteGroupLabel
                                        >
                                            {{ group.value }}
                                        </div>
                                        @for (item of group.items; track item.value) {
                                            <div
                                                class="demo-option group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-2 leading-4"
                                                [value]="item"
                                                [textValue]="item.label"
                                                rdxAutocompleteItem
                                            >
                                                <span class="truncate">{{ item.label }}</span>
                                                <span
                                                    class="text-muted-foreground group-data-highlighted:text-primary-foreground text-xs"
                                                >
                                                    {{ group.value === 'Suggestions' ? 'Application' : 'Command' }}
                                                </span>
                                            </div>
                                        }
                                    </div>
                                }
                                <div
                                    class="text-muted-foreground px-3 text-sm leading-4 data-empty:py-4"
                                    rdxAutocompleteEmpty
                                >
                                    No results found.
                                </div>
                            </div>

                            <div
                                class="text-muted-foreground border-border flex shrink-0 items-center justify-between border-t px-4 py-2.5 text-xs"
                            >
                                <span class="flex items-center gap-1">
                                    Activate
                                    <kbd
                                        class="border-border bg-muted inline-flex h-5 min-w-5 items-center justify-center rounded border px-1 font-mono text-[10px]"
                                    >
                                        Enter
                                    </kbd>
                                </span>
                                <span class="flex items-center gap-1">
                                    Actions
                                    <kbd
                                        class="border-border bg-muted inline-flex h-5 min-w-5 items-center justify-center rounded border px-1 font-mono text-[10px]"
                                    >
                                        Cmd
                                    </kbd>
                                    <kbd
                                        class="border-border bg-muted inline-flex h-5 min-w-5 items-center justify-center rounded border px-1 font-mono text-[10px]"
                                    >
                                        K
                                    </kbd>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </ng-template>
        </div>
    `
})
export class AutocompleteCommandPalette {
    readonly open = signal(false);
    private readonly search = viewChild<ElementRef<HTMLInputElement>>('cmdInput');

    protected focusSearchAfterOpen(open: boolean): void {
        const search = this.search()?.nativeElement;
        if (open && search && search.ownerDocument.activeElement === search.closest('[rdxDialogPopup]')) {
            search.focus({ preventScroll: true });
        }
    }

    readonly groups: Group[] = [
        {
            value: 'Suggestions',
            items: [
                { value: 'linear', label: 'Linear' },
                { value: 'figma', label: 'Figma' },
                { value: 'slack', label: 'Slack' },
                { value: 'youtube', label: 'YouTube' },
                { value: 'raycast', label: 'Raycast' },
                { value: 'notion', label: 'Notion' },
                { value: 'github', label: 'GitHub' },
                { value: 'jira', label: 'Jira' },
                { value: 'calendar', label: 'Google Calendar' },
                { value: 'chrome', label: 'Google Chrome' },
                { value: 'mail', label: 'Apple Mail' },
                { value: 'terminal', label: 'Terminal' }
            ]
        },
        {
            value: 'Commands',
            items: [
                { value: 'clipboard-history', label: 'Clipboard History' },
                { value: 'import-extension', label: 'Import Extension' },
                { value: 'create-snippet', label: 'Create Snippet' },
                { value: 'system-preferences', label: 'System Preferences' },
                { value: 'window-management', label: 'Window Management' },
                { value: 'toggle-dark-mode', label: 'Toggle Dark Mode' },
                { value: 'new-window', label: 'New Window' },
                { value: 'new-tab', label: 'New Tab' },
                { value: 'search-docs', label: 'Search Documentation' },
                { value: 'capture-screen', label: 'Capture Screenshot' },
                { value: 'close-sidebar', label: 'Toggle Sidebar' },
                { value: 'toggle-terminal', label: 'Toggle Integrated Terminal' },
                { value: 'run-script', label: 'Run Script' }
            ]
        }
    ];
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `match-sorter`, `@tanstack/angular-virtual` when an example imports them.
