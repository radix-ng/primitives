import { Component, signal } from '@angular/core';
import {
    RdxAutocompleteGroup,
    RdxAutocompleteGroupLabel,
    RdxAutocompleteInput,
    RdxAutocompleteItem,
    RdxAutocompleteList,
    RdxAutocompletePopup,
    RdxAutocompletePortal,
    RdxAutocompletePositioner,
    RdxAutocompleteRoot,
    type RdxAutocompleteCollection,
    type RdxAutocompleteGroupData
} from '@radix-ng/primitives/autocomplete';
import { groups, serverResults } from './collection-data';
import { classes, installProbe } from './contract';

@Component({
    selector: 'parity-autocomplete',
    imports: [
        RdxAutocompleteRoot,
        RdxAutocompleteInput,
        RdxAutocompletePortal,
        RdxAutocompletePositioner,
        RdxAutocompletePopup,
        RdxAutocompleteList,
        RdxAutocompleteGroup,
        RdxAutocompleteGroupLabel,
        RdxAutocompleteItem
    ],
    template: `
        <form>
            <div
                #root="rdxAutocompleteRoot"
                [items]="groups"
                [filteredItems]="external()"
                [limit]="3"
                rdxAutocompleteRoot
                name="query"
            >
                <input [class]="classes.input" data-testid="input" aria-label="Query" rdxAutocompleteInput />
                <div *rdxAutocompletePortal rdxAutocompletePositioner>
                    <div [class]="classes.popup" data-testid="popup" rdxAutocompletePopup>
                        <div rdxAutocompleteList>
                            @for (group of resultGroups(root.filteredCollection()); track group.label) {
                                <div rdxAutocompleteGroup>
                                    <div data-group rdxAutocompleteGroupLabel>{{ group.label }}</div>
                                    @for (item of group.items; track item) {
                                        <div [value]="item" rdxAutocompleteItem>{{ item }}</div>
                                    }
                                </div>
                            }
                        </div>
                    </div>
                </div>
            </div>
        </form>
        <button (click)="external.set(serverResults)" data-testid="server-results" type="button">Server results</button>
        <button (click)="external.set([])" data-testid="empty-results" type="button">No server results</button>
        <button (click)="external.set(undefined)" data-testid="local-results" type="button">Local results</button>
    `
})
export class AngularAutocompleteCollections {
    protected readonly classes = classes;
    protected readonly groups = groups;
    protected readonly serverResults = serverResults;
    protected readonly external = signal<RdxAutocompleteCollection<string> | undefined>(undefined);

    constructor() {
        installProbe();
    }

    protected resultGroups(collection: RdxAutocompleteCollection<string>): readonly RdxAutocompleteGroupData<string>[] {
        return collection as readonly RdxAutocompleteGroupData<string>[];
    }
}
