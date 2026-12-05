import { Component } from '@angular/core';
import {
    RdxAutocompleteAnchor,
    RdxAutocompleteInput,
    RdxAutocompleteItem,
    RdxAutocompleteList,
    RdxAutocompletePopup,
    RdxAutocompletePortal,
    RdxAutocompletePositioner,
    RdxAutocompleteRoot,
    RdxAutocompleteTrigger
} from '@radix-ng/primitives/autocomplete';
import {
    RdxComboboxAnchor,
    RdxComboboxInput,
    RdxComboboxItem,
    RdxComboboxList,
    RdxComboboxPopup,
    RdxComboboxPortal,
    RdxComboboxPositioner,
    RdxComboboxRoot,
    RdxComboboxTrigger,
    type RdxComboboxOpenChange
} from '@radix-ng/primitives/combobox';
import type { RdxInitialFocus, RdxReturnFocus } from '@radix-ng/primitives/floating-focus-manager';
import { installProbe, popupClass, popupLifecycle } from './contract';

@Component({
    selector: 'parity-combobox',
    imports: [
        RdxComboboxRoot,
        RdxComboboxAnchor,
        RdxComboboxTrigger,
        RdxComboboxPortal,
        RdxComboboxPositioner,
        RdxComboboxPopup,
        RdxComboboxInput,
        RdxComboboxList,
        RdxComboboxItem,
        RdxAutocompleteRoot,
        RdxAutocompleteAnchor,
        RdxAutocompleteTrigger,
        RdxAutocompletePortal,
        RdxAutocompletePositioner,
        RdxAutocompletePopup,
        RdxAutocompleteInput,
        RdxAutocompleteList,
        RdxAutocompleteItem
    ],
    template: `
        <button data-testid="final" type="button">After close</button>
        @if (autocomplete) {
            <div
                #root="rdxAutocompleteRoot"
                (onOpenChange)="holdClose($event)"
                (onOpenChangeComplete)="completed($event)"
                rdxAutocompleteRoot
                modal
            >
                <button data-testid="trigger" rdxAutocompleteAnchor rdxAutocompleteTrigger>Options</button>
                <ng-template [keepMounted]="retain" rdxAutocompletePortal>
                    <div rdxAutocompletePositioner>
                        <div
                            [class]="popupClass"
                            [initialFocus]="initialFocus"
                            [finalFocus]="finalFocus"
                            data-testid="popup"
                            rdxAutocompletePopup
                        >
                            <button data-testid="initial" type="button">Popup action</button>
                            <input data-testid="input" aria-label="Search" rdxAutocompleteInput />
                            <div rdxAutocompleteList>
                                <div value="Apple" rdxAutocompleteItem>Apple</div>
                            </div>
                        </div>
                    </div>
                </ng-template>
                <button (click)="root.unmount()" data-testid="release" type="button">Finish exit</button>
            </div>
        } @else {
            <div
                #root="rdxComboboxRoot"
                (onOpenChange)="holdClose($event)"
                (onOpenChangeComplete)="completed($event)"
                rdxComboboxRoot
                modal
            >
                <button data-testid="trigger" rdxComboboxAnchor rdxComboboxTrigger>Options</button>
                <ng-template [keepMounted]="retain" rdxComboboxPortal>
                    <div rdxComboboxPositioner>
                        <div
                            [class]="popupClass"
                            [initialFocus]="initialFocus"
                            [finalFocus]="finalFocus"
                            data-testid="popup"
                            rdxComboboxPopup
                        >
                            <button data-testid="initial" type="button">Popup action</button>
                            <input data-testid="input" aria-label="Search" rdxComboboxInput />
                            <div rdxComboboxList>
                                <div value="Apple" rdxComboboxItem>Apple</div>
                            </div>
                        </div>
                    </div>
                </ng-template>
                <button (click)="root.unmount()" data-testid="release" type="button">Finish exit</button>
            </div>
        }
    `
})
export class AngularPickerLifecycle {
    protected readonly autocomplete = popupLifecycle?.autocomplete;
    protected readonly retain = popupLifecycle?.retain ?? false;
    protected readonly popupClass = popupClass;
    private readonly probe = installProbe();

    protected readonly initialFocus: RdxInitialFocus = (interaction) => {
        this.probe.initialFocus.push(interaction);
        return document.querySelector<HTMLElement>('[data-testid="initial"]');
    };

    protected readonly finalFocus: RdxReturnFocus = (interaction) => {
        this.probe.finalFocus.push(interaction);
        return document.querySelector<HTMLElement>('[data-testid="final"]');
    };

    protected holdClose({ open, eventDetails }: RdxComboboxOpenChange): void {
        if (!open) eventDetails.preventUnmountOnClose();
    }

    protected completed(open: boolean): void {
        this.probe.completions.push(open);
    }
}
