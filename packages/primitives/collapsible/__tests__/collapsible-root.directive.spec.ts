import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RdxCollapsiblePanelPresenceDirective } from '../src/collapsible-panel-presence.directive';
import { RdxCollapsiblePanelDirective } from '../src/collapsible-panel.directive';
import { RdxCollapsibleOpenChangeEvent, RdxCollapsibleRootDirective } from '../src/collapsible-root.directive';
import { RdxCollapsibleTriggerDirective } from '../src/collapsible-trigger.directive';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        RdxCollapsibleRootDirective,
        RdxCollapsibleTriggerDirective,
        RdxCollapsiblePanelDirective,
        RdxCollapsiblePanelPresenceDirective
    ],
    template: `
        <div
            [disabled]="disabled()"
            [open]="open()"
            [defaultOpen]="defaultOpen()"
            (onOpenChange)="handleOpenChange($event)"
            (openChange)="requests.push($event)"
            (onOpenChangeComplete)="completions.push($event)"
            rdxCollapsibleRoot
        >
            <button rdxCollapsibleTrigger>Trigger</button>
            <div
                *rdxCollapsiblePanelPresence="{ hiddenUntilFound: hiddenUntilFound(), keepMounted: keepMounted() }"
                [id]="panelId()"
                rdxCollapsiblePanel
            >
                Panel
            </div>
        </div>
    `
})
class CollapsibleHost {
    readonly open = signal<boolean | undefined>(false);
    readonly defaultOpen = signal(false);
    readonly requests: boolean[] = [];
    readonly completions: boolean[] = [];
    readonly disabled = signal(false);
    readonly keepMounted = signal<boolean | undefined>(undefined);
    readonly hiddenUntilFound = signal<boolean | undefined>(undefined);
    readonly panelId = signal<string | undefined>(undefined);
    readonly changes: RdxCollapsibleOpenChangeEvent[] = [];

    acceptChanges = true;
    cancelNextChange = false;

    handleOpenChange(change: RdxCollapsibleOpenChangeEvent): void {
        this.changes.push(change);

        if (this.cancelNextChange) {
            change.eventDetails.cancel();
            this.cancelNextChange = false;
            return;
        }

        if (this.acceptChanges) this.open.set(change.open);
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        RdxCollapsibleRootDirective,
        RdxCollapsibleTriggerDirective,
        RdxCollapsiblePanelDirective,
        RdxCollapsiblePanelPresenceDirective
    ],
    template: `
        <div defaultOpen rdxCollapsibleRoot>
            <button rdxCollapsibleTrigger>Trigger</button>
            <div *rdxCollapsiblePanelPresence rdxCollapsiblePanel>Panel</div>
        </div>
    `
})
class DefaultOpenHost {}

describe('RdxCollapsibleRootDirective', () => {
    let fixture: ComponentFixture<CollapsibleHost>;
    let host: CollapsibleHost;

    const trigger = () =>
        fixture.debugElement.query(By.css('[rdxCollapsibleTrigger]')).nativeElement as HTMLButtonElement;
    const panel = () => fixture.nativeElement.querySelector('[rdxCollapsiblePanel]') as HTMLElement | null;

    function setup(configure?: (host: CollapsibleHost) => void) {
        fixture = TestBed.createComponent(CollapsibleHost);
        host = fixture.componentInstance;
        configure?.(host);
        fixture.detectChanges();
    }

    it('unmounts the closed panel by default', () => {
        setup();

        expect(trigger().getAttribute('aria-expanded')).toBe('false');
        expect(trigger().getAttribute('aria-controls')).toBeNull();
        expect(panel()).toBeNull();
    });

    it('opens from the trigger and emits cancelable event details', () => {
        setup();

        trigger().click();
        fixture.detectChanges();

        const renderedPanel = panel();

        expect(host.changes).toHaveLength(1);
        expect(host.changes[0].open).toBe(true);
        expect(host.changes[0].eventDetails.reason).toBe('trigger-press');
        expect(host.changes[0].eventDetails.event).toBeInstanceOf(MouseEvent);
        expect(host.changes[0].eventDetails.trigger).toBe(trigger());
        expect(renderedPanel).not.toBeNull();
        expect(trigger().getAttribute('aria-expanded')).toBe('true');
        expect(trigger().getAttribute('aria-controls')).toBe(renderedPanel?.id);
    });

    it('keeps a controlled panel closed despite the default and until its parent accepts a request', () => {
        setup((host) => {
            host.defaultOpen.set(true);
            host.acceptChanges = false;
        });
        expect(panel()).toBeNull();
        expect(host.requests).toEqual([]);

        trigger().click();
        fixture.detectChanges();
        expect(host.requests).toEqual([true]);
        expect(host.changes.at(-1)?.eventDetails.reason).toBe('trigger-press');
        expect(trigger().getAttribute('aria-expanded')).toBe('false');
        expect(panel()).toBeNull();
        expect(host.completions).toEqual([]);

        host.open.set(true);
        fixture.detectChanges();
        expect(trigger().getAttribute('aria-expanded')).toBe('true');
        expect(panel()).not.toBeNull();

        trigger().click();
        fixture.detectChanges();
        expect(host.requests).toEqual([true, false]);
        expect(trigger().getAttribute('aria-expanded')).toBe('true');
        expect(panel()).not.toBeNull();
    });

    it('ignores a late defaultOpen on a closed uncontrolled panel', () => {
        setup((host) => host.open.set(undefined));

        host.defaultOpen.set(true);
        fixture.detectChanges();

        expect(trigger().getAttribute('aria-expanded')).toBe('false');
        expect(panel()).toBeNull();
        expect(host.requests).toEqual([]);
        expect(host.completions).toEqual([]);
    });

    it('does not commit a canceled trigger change', () => {
        setup();
        host.cancelNextChange = true;

        trigger().click();
        fixture.detectChanges();

        expect(host.changes).toHaveLength(1);
        expect(host.open()).toBe(false);
        expect(trigger().getAttribute('aria-expanded')).toBe('false');
        expect(panel()).toBeNull();
    });

    it('keeps disabled triggers focusable and inert', () => {
        setup();
        host.disabled.set(true);
        fixture.detectChanges();

        expect(trigger().getAttribute('data-disabled')).toBe('');
        expect(trigger().getAttribute('aria-disabled')).toBe('true');
        expect(trigger().hasAttribute('disabled')).toBe(false);

        trigger().click();
        fixture.detectChanges();

        expect(host.changes).toHaveLength(0);
        expect(host.open()).toBe(false);
    });

    it('uses the panel id for trigger aria-controls', () => {
        setup();
        host.panelId.set('custom-panel-id');
        host.open.set(true);
        fixture.detectChanges();

        expect(panel()?.id).toBe('custom-panel-id');
        expect(trigger().getAttribute('aria-controls')).toBe('custom-panel-id');
    });

    it('opens hiddenUntilFound panels on beforematch with reason none', () => {
        setup();
        host.hiddenUntilFound.set(true);
        fixture.detectChanges();

        const hiddenPanel = panel();

        expect(hiddenPanel).not.toBeNull();
        expect(hiddenPanel?.getAttribute('hidden')).toBe('until-found');

        hiddenPanel?.dispatchEvent(new Event('beforematch'));
        fixture.detectChanges();

        expect(host.open()).toBe(true);
        expect(host.changes.at(-1)?.eventDetails.reason).toBe('none');
        expect(panel()?.getAttribute('hidden')).toBeNull();
    });

    it('applies defaultOpen before first interaction', () => {
        const defaultOpenFixture = TestBed.createComponent(DefaultOpenHost);
        defaultOpenFixture.detectChanges();

        const defaultTrigger = defaultOpenFixture.debugElement.query(By.css('[rdxCollapsibleTrigger]'))
            .nativeElement as HTMLButtonElement;
        const defaultPanel = defaultOpenFixture.nativeElement.querySelector(
            '[rdxCollapsiblePanel]'
        ) as HTMLElement | null;

        expect(defaultTrigger.getAttribute('aria-expanded')).toBe('true');
        expect(defaultPanel).not.toBeNull();
        expect(defaultPanel?.getAttribute('data-open')).toBe('');
    });
});
