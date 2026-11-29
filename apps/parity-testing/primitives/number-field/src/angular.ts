import { Component, input, provideZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
    RdxNumberFieldDecrement,
    RdxNumberFieldIncrement,
    RdxNumberFieldInput,
    RdxNumberFieldRoot,
    RdxNumberFieldScrubArea,
    type RdxNumberFieldValueChangeEvent,
    type RdxNumberFieldValueCommitEvent
} from '@radix-ng/primitives/number-field';
import { config, installProbe } from './contract';
import { AngularNumberFieldWithField } from './field.angular';

@Component({
    selector: 'parity-number-field-parts',
    imports: [RdxNumberFieldInput, RdxNumberFieldDecrement, RdxNumberFieldIncrement, RdxNumberFieldScrubArea],
    template: `
        <input aria-label="Amount" rdxNumberFieldInput />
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
        <form id="external"></form>
        <form id="local">
            @if (bound) {
                <div
                    [(value)]="value"
                    [defaultValue]="defaultValue()"
                    [format]="settings.format"
                    [locale]="settings.locale ?? 'en'"
                    [min]="settings.min"
                    [max]="settings.max"
                    [step]="settings.step"
                    [form]="formOwner()"
                    [disabled]="settings.disabled"
                    [allowOutOfRange]="settings.allowOutOfRange"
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
                    [form]="formOwner()"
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
        @if (settings.form) {
            <button (click)="formOwner.set(undefined)" type="button">Use local form</button>
            <button (click)="formOwner.set('')" type="button">Unset form owner</button>
            <button (click)="formOwner.set('external')" type="button">Use external form</button>
        }
    `
})
class AngularNumberField {
    protected readonly settings = config();
    protected readonly bound = this.settings.value !== undefined;
    protected readonly value = signal<number | null>(this.settings.value ?? null);
    protected readonly defaultValue = signal<number | undefined>(this.settings.defaultValue);
    protected readonly showScrub = signal(true);
    protected readonly formOwner = signal(this.settings.form);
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

const root = config().fieldValidationMode ? AngularNumberFieldWithField : AngularNumberField;
void bootstrapApplication(root, { providers: [provideZonelessChangeDetection()] });
