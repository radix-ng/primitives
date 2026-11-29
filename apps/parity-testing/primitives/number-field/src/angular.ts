import { Component, input, provideZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
    RdxNumberFieldDecrement,
    RdxNumberFieldHiddenInput,
    RdxNumberFieldIncrement,
    RdxNumberFieldInput,
    RdxNumberFieldRoot,
    RdxNumberFieldScrubArea,
    type RdxNumberFieldValueChangeEvent,
    type RdxNumberFieldValueCommitEvent
} from '@radix-ng/primitives/number-field';
import { config, installProbe } from './contract';

@Component({
    selector: 'parity-number-field-parts',
    imports: [
        RdxNumberFieldInput,
        RdxNumberFieldHiddenInput,
        RdxNumberFieldDecrement,
        RdxNumberFieldIncrement,
        RdxNumberFieldScrubArea
    ],
    template: `
        <input aria-label="Amount" rdxNumberFieldInput />
        <input rdxNumberFieldHiddenInput />
        <button rdxNumberFieldDecrement>−</button>
        <button rdxNumberFieldIncrement>+</button>
        @if (showScrub()) {
            <span data-scrub rdxNumberFieldScrubArea>Scrub amount</span>
        }
    `
})
class NumberFieldParts {
    readonly showScrub = input.required<boolean>();
}

@Component({
    selector: 'parity-number-field',
    imports: [NumberFieldParts, RdxNumberFieldRoot],
    template: `
        <form>
            @if (bound) {
                <div
                    [(value)]="value"
                    [defaultValue]="defaultValue()"
                    [format]="settings.format"
                    [locale]="settings.locale ?? 'en'"
                    [min]="settings.min"
                    [max]="settings.max"
                    [snapOnStep]="settings.snapOnStep"
                    [allowWheelScrub]="settings.allowWheelScrub"
                    [readonly]="settings.readOnly"
                    [required]="settings.required"
                    (onValueChange)="recordChange($event)"
                    (onValueCommitted)="recordCommit($event)"
                    name="amount"
                    data-root
                    rdxNumberFieldRoot
                >
                    <parity-number-field-parts [showScrub]="showScrub()" />
                </div>
            } @else {
                <div
                    [defaultValue]="defaultValue()"
                    [format]="settings.format"
                    (onValueChange)="recordChange($event)"
                    (onValueCommitted)="recordCommit($event)"
                    name="amount"
                    data-root
                    rdxNumberFieldRoot
                >
                    <parity-number-field-parts [showScrub]="showScrub()" />
                </div>
            }
        </form>
        <button (click)="changeDefault()" type="button">Change default</button>
        @if (bound) {
            <button (click)="value.set(8)" type="button">Write value</button>
        }
        <button (click)="showScrub.set(false)" type="button">Remove scrub area</button>
    `
})
class AngularNumberField {
    protected readonly settings = config();
    protected readonly bound = this.settings.value !== undefined;
    protected readonly value = signal<number | null>(this.settings.value ?? null);
    protected readonly defaultValue = signal<number | undefined>(this.settings.defaultValue);
    protected readonly showScrub = signal(true);
    protected readonly probe = installProbe();

    protected recordChange({ value, eventDetails }: RdxNumberFieldValueChangeEvent): void {
        if (eventDetails.reason === this.settings.cancelReason) eventDetails.cancel();
        this.probe.changes.push({ value, reason: eventDetails.reason });
        this.probe.nativeEvents.push({ type: eventDetails.event.type, trusted: eventDetails.event.isTrusted });
    }

    protected recordCommit({ value, eventDetails: { reason, event } }: RdxNumberFieldValueCommitEvent): void {
        this.probe.commits.push({ value, reason, type: event.type, trusted: event.isTrusted });
    }

    protected changeDefault(): void {
        this.defaultValue.update((value) => (value ?? 0) + 40);
    }
}

void bootstrapApplication(AngularNumberField, { providers: [provideZonelessChangeDetection()] });
