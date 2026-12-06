# Autocomplete — Grid

> One example from the [Autocomplete](../components/autocomplete.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

An emoji picker: enable `grid` and wrap each row in `rdxAutocompleteRow` for two-dimensional arrow
navigation. The search input lives **inside** the popup (opened by the trigger) and auto-focuses on
open; pressing an item inserts it into the message field, and `onValueChange` is ignored when
`reason === 'item-press'` so the search box is not overwritten.

```typescript
import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChild } from '@angular/core';
import {
    RdxAutocompleteAnchor,
    RdxAutocompleteEmpty,
    RdxAutocompleteGroup,
    RdxAutocompleteGroupLabel,
    RdxAutocompleteInput,
    RdxAutocompleteItem,
    RdxAutocompletePopup,
    RdxAutocompletePortal,
    RdxAutocompletePositioner,
    RdxAutocompleteRoot,
    RdxAutocompleteRow,
    RdxAutocompleteTrigger,
    type AutocompleteValueChangeDetails
} from '@radix-ng/primitives/autocomplete';

interface Emoji {
    emoji: string;
    name: string;
}

interface EmojiGroup {
    label: string;
    rows: Emoji[][];
}

const COLUMNS = 5;

function chunk<T>(items: T[], size: number): T[][] {
    const result: T[][] = [];
    for (let i = 0; i < items.length; i += size) {
        result.push(items.slice(i, i + size));
    }
    return result;
}

/**
 * Grid layout (an emoji picker). `grid` enables two-dimensional arrow navigation — Up/Down by row
 * (keeping the column), Left/Right within a row. The search `Input` lives **inside** the `Popup`
 * (opened by the `Trigger`) and auto-focuses on open. Pressing an emoji inserts it into the message
 * field; the consumer cancels the `item-press` value request and closes the popup so the search query
 * is not replaced by the emoji name.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'autocomplete-grid',
    imports: [
        RdxAutocompleteRoot,
        RdxAutocompleteAnchor,
        RdxAutocompleteInput,
        RdxAutocompleteTrigger,
        RdxAutocompletePortal,
        RdxAutocompletePositioner,
        RdxAutocompletePopup,
        RdxAutocompleteRow,
        RdxAutocompleteItem,
        RdxAutocompleteGroup,
        RdxAutocompleteGroupLabel,
        RdxAutocompleteEmpty
    ],
    template: `
        <div class="flex w-64 max-w-full">
            <input
                class="demo-input relative h-8 min-w-0 flex-1 px-2 focus:z-10"
                #message
                placeholder="Message…"
                aria-label="Message"
            />

            <div
                [(open)]="open"
                [value]="search()"
                (onValueChange)="onSearch($event)"
                (onOpenChangeComplete)="onOpenComplete($event)"
                grid
                rdxAutocompleteRoot
            >
                <button
                    class="demo-button demo-button-outline data-popup-open:bg-muted relative -ms-px size-8 text-base focus-visible:z-10"
                    rdxAutocompleteTrigger
                    rdxAutocompleteAnchor
                    aria-label="Choose emoji"
                >
                    😀
                </button>

                <div
                    class="z-50 data-closed:pointer-events-none"
                    *rdxAutocompletePortal
                    [sideOffset]="4"
                    rdxAutocompletePositioner
                    align="end"
                >
                    <div
                        class="demo-popup flex max-h-(--available-height) w-64 max-w-(--available-width) flex-col outline-none"
                        rdxAutocompletePopup
                    >
                        <input
                            class="demo-input h-8 w-full shrink-0 border-x-0 border-t-0 px-2"
                            rdxAutocompleteInput
                            placeholder="Search emojis…"
                            aria-label="Search emojis"
                        />
                        <div
                            class="max-h-64 min-h-0 scroll-py-1 overflow-y-auto overscroll-contain py-1 in-data-empty:p-0"
                        >
                            @for (group of groups; track group.label) {
                                <div class="pb-2 last:pb-0" rdxAutocompleteGroup>
                                    <div
                                        class="text-muted-foreground px-2 py-2 text-sm leading-4 select-none"
                                        rdxAutocompleteGroupLabel
                                    >
                                        {{ group.label }}
                                    </div>
                                    @for (row of group.rows; track $index) {
                                        <div class="grid grid-cols-5" rdxAutocompleteRow>
                                            @for (item of row; track item.emoji) {
                                                <div
                                                    class="demo-option flex h-10 items-center justify-center text-xl"
                                                    [textValue]="item.name"
                                                    rdxAutocompleteItem
                                                >
                                                    {{ item.emoji }}
                                                </div>
                                            }
                                        </div>
                                    }
                                </div>
                            }
                        </div>
                        <div class="text-muted-foreground px-2 text-sm leading-4 data-empty:py-4" rdxAutocompleteEmpty>
                            No emoji found.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
})
export class AutocompleteGrid {
    protected readonly message = viewChild<ElementRef<HTMLInputElement>>('message');

    readonly search = signal('');
    readonly open = signal(false);

    readonly groups: EmojiGroup[] = [
        {
            label: 'Smileys & Emotion',
            rows: chunk(
                [
                    { emoji: '😀', name: 'grinning face' },
                    { emoji: '😃', name: 'grinning face with big eyes' },
                    { emoji: '😄', name: 'grinning face with smiling eyes' },
                    { emoji: '😁', name: 'beaming face with smiling eyes' },
                    { emoji: '😆', name: 'grinning squinting face' },
                    { emoji: '😅', name: 'grinning face with sweat' },
                    { emoji: '🤣', name: 'rolling on the floor laughing' },
                    { emoji: '😂', name: 'face with tears of joy' },
                    { emoji: '🙂', name: 'slightly smiling face' },
                    { emoji: '🙃', name: 'upside-down face' },
                    { emoji: '😉', name: 'winking face' },
                    { emoji: '😊', name: 'smiling face with smiling eyes' },
                    { emoji: '😇', name: 'smiling face with halo' },
                    { emoji: '🥰', name: 'smiling face with hearts' },
                    { emoji: '😍', name: 'smiling face with heart-eyes' },
                    { emoji: '🤩', name: 'star-struck' },
                    { emoji: '😘', name: 'face blowing a kiss' },
                    { emoji: '😗', name: 'kissing face' },
                    { emoji: '☺️', name: 'smiling face' },
                    { emoji: '😚', name: 'kissing face with closed eyes' },
                    { emoji: '😙', name: 'kissing face with smiling eyes' },
                    { emoji: '🥲', name: 'smiling face with tear' },
                    { emoji: '😋', name: 'face savoring food' },
                    { emoji: '😛', name: 'face with tongue' },
                    { emoji: '😜', name: 'winking face with tongue' },
                    { emoji: '🤪', name: 'zany face' },
                    { emoji: '😝', name: 'squinting face with tongue' },
                    { emoji: '🤑', name: 'money-mouth face' },
                    { emoji: '🤗', name: 'hugging face' },
                    { emoji: '🤭', name: 'face with hand over mouth' }
                ],
                COLUMNS
            )
        },
        {
            label: 'Animals & Nature',
            rows: chunk(
                [
                    { emoji: '🐶', name: 'dog face' },
                    { emoji: '🐱', name: 'cat face' },
                    { emoji: '🐭', name: 'mouse face' },
                    { emoji: '🐹', name: 'hamster' },
                    { emoji: '🐰', name: 'rabbit face' },
                    { emoji: '🦊', name: 'fox' },
                    { emoji: '🐻', name: 'bear' },
                    { emoji: '🐼', name: 'panda' },
                    { emoji: '🐨', name: 'koala' },
                    { emoji: '🐯', name: 'tiger face' },
                    { emoji: '🦁', name: 'lion' },
                    { emoji: '🐮', name: 'cow face' },
                    { emoji: '🐷', name: 'pig face' },
                    { emoji: '🐽', name: 'pig nose' },
                    { emoji: '🐸', name: 'frog' },
                    { emoji: '🐵', name: 'monkey face' },
                    { emoji: '🙈', name: 'see-no-evil monkey' },
                    { emoji: '🙉', name: 'hear-no-evil monkey' },
                    { emoji: '🙊', name: 'speak-no-evil monkey' },
                    { emoji: '🐒', name: 'monkey' },
                    { emoji: '🐔', name: 'chicken' },
                    { emoji: '🐧', name: 'penguin' },
                    { emoji: '🐦', name: 'bird' },
                    { emoji: '🐤', name: 'baby chick' },
                    { emoji: '🐣', name: 'hatching chick' },
                    { emoji: '🐥', name: 'front-facing baby chick' },
                    { emoji: '🦆', name: 'duck' },
                    { emoji: '🦅', name: 'eagle' },
                    { emoji: '🦉', name: 'owl' },
                    { emoji: '🦇', name: 'bat' }
                ],
                COLUMNS
            )
        },
        {
            label: 'Food & Drink',
            rows: chunk(
                [
                    { emoji: '🍎', name: 'red apple' },
                    { emoji: '🍏', name: 'green apple' },
                    { emoji: '🍊', name: 'tangerine' },
                    { emoji: '🍋', name: 'lemon' },
                    { emoji: '🍌', name: 'banana' },
                    { emoji: '🍉', name: 'watermelon' },
                    { emoji: '🍇', name: 'grapes' },
                    { emoji: '🍓', name: 'strawberry' },
                    { emoji: '🫐', name: 'blueberries' },
                    { emoji: '🍈', name: 'melon' },
                    { emoji: '🍒', name: 'cherries' },
                    { emoji: '🍑', name: 'peach' },
                    { emoji: '🥭', name: 'mango' },
                    { emoji: '🍍', name: 'pineapple' },
                    { emoji: '🥥', name: 'coconut' },
                    { emoji: '🥝', name: 'kiwi fruit' },
                    { emoji: '🍅', name: 'tomato' },
                    { emoji: '🍆', name: 'eggplant' },
                    { emoji: '🥑', name: 'avocado' },
                    { emoji: '🥦', name: 'broccoli' },
                    { emoji: '🥬', name: 'leafy greens' },
                    { emoji: '🥒', name: 'cucumber' },
                    { emoji: '🌶️', name: 'hot pepper' },
                    { emoji: '🫑', name: 'bell pepper' },
                    { emoji: '🌽', name: 'ear of corn' },
                    { emoji: '🥕', name: 'carrot' },
                    { emoji: '🫒', name: 'olive' },
                    { emoji: '🧄', name: 'garlic' },
                    { emoji: '🧅', name: 'onion' },
                    { emoji: '🥔', name: 'potato' }
                ],
                COLUMNS
            )
        }
    ];

    private readonly emojiByName = new Map(
        this.groups.flatMap((group) => group.rows.flat()).map((item) => [item.name, item.emoji])
    );

    /** On selection (`item-press`) insert the emoji; otherwise update the search query. */
    onSearch(details: AutocompleteValueChangeDetails): void {
        if (details.reason === 'item-press') {
            details.eventDetails.cancel();
            this.open.set(false);
            const emoji = this.emojiByName.get(details.value);
            if (emoji) {
                this.insert(emoji);
            }
            return;
        }
        this.search.set(details.value);
    }

    private insert(emoji: string): void {
        const input = this.message()?.nativeElement;
        if (!input) {
            return;
        }
        const start = input.selectionStart ?? input.value.length;
        const end = input.selectionEnd ?? input.value.length;
        input.value = input.value.slice(0, start) + emoji + input.value.slice(end);
        const caret = start + emoji.length;
        input.setSelectionRange(caret, caret);
        // Focus the message field synchronously inside the `onValueChange` callback. The autocomplete
        // detects that the consumer moved focus and skips its own restoration, so this just works.
        input.focus();
        this.open.set(false);
    }

    /** Reset the search query once the popup has fully closed. */
    onOpenComplete(open: boolean): void {
        if (!open) {
            this.search.set('');
        }
    }
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `match-sorter`, `@tanstack/angular-virtual` when an example imports them.
