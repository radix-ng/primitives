import { Component, DestroyRef, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RdxCollapsiblePanelPresenceDirective } from '../src/collapsible-panel-presence.directive';
import { RdxCollapsiblePanelDirective } from '../src/collapsible-panel.directive';
import { RdxCollapsibleRootDirective } from '../src/collapsible-root.directive';
import { RdxCollapsibleTriggerDirective } from '../src/collapsible-trigger.directive';

class Lifetime {
    created = 0;
    destroyed = 0;
}

@Component({
    selector: 'test-panel-child',
    template: '<input aria-label="Draft" value="initial" />'
})
class PanelChild {
    constructor() {
        const lifetime = inject(Lifetime);
        lifetime.created++;
        inject(DestroyRef).onDestroy(() => lifetime.destroyed++);
    }
}

@Component({
    providers: [Lifetime],
    imports: [
        PanelChild,
        RdxCollapsibleRootDirective,
        RdxCollapsibleTriggerDirective,
        RdxCollapsiblePanelDirective,
        RdxCollapsiblePanelPresenceDirective
    ],
    template: `
        <div [(open)]="open" rdxCollapsibleRoot>
            <button rdxCollapsibleTrigger>Toggle</button>
            <div *rdxCollapsiblePanelPresence="options()" rdxCollapsiblePanel>
                <test-panel-child />
            </div>
        </div>
    `
})
class PanelHost {
    readonly open = signal(false);
    readonly options = signal<{ keepMounted?: boolean; hiddenUntilFound?: boolean }>({});
}

@Component({
    imports: [RdxCollapsibleRootDirective, RdxCollapsiblePanelDirective],
    template: '<div rdxCollapsibleRoot><div rdxCollapsiblePanel>Missing owner</div></div>'
})
class MissingOwnerHost {}

describe('Collapsible Panel view ownership', () => {
    it('never creates initially closed children and destroys each completed view', () => {
        const fixture = TestBed.createComponent(PanelHost);
        const host = fixture.componentInstance;
        const lifetime = fixture.debugElement.injector.get(Lifetime);
        const query = () => fixture.nativeElement.querySelector('input') as HTMLInputElement | null;

        fixture.detectChanges();
        expect(lifetime.created).toBe(0);
        host.open.set(true);
        fixture.detectChanges();
        const first = query()!;
        const panelId = first.closest('[rdxCollapsiblePanel]')!.id;
        first.value = 'edited';
        host.open.set(false);
        fixture.detectChanges();
        expect(query()).toBeNull();
        expect(lifetime.destroyed).toBe(1);

        host.open.set(true);
        fixture.detectChanges();
        expect(lifetime.created).toBe(2);
        expect(query()).not.toBe(first);
        expect(query()?.value).toBe('initial');
        expect(query()?.closest('[rdxCollapsiblePanel]')?.id).toBe(panelId);
        fixture.destroy();
        expect(lifetime.destroyed).toBe(2);
    });

    it.each([
        { options: { keepMounted: true }, hidden: '' },
        { options: { hiddenUntilFound: true }, hidden: 'until-found' }
    ])('retains the same child and its native value with $options', ({ options, hidden }) => {
        const fixture = TestBed.createComponent(PanelHost);
        const host = fixture.componentInstance;
        const lifetime = fixture.debugElement.injector.get(Lifetime);
        host.options.set(options);
        fixture.detectChanges();
        const first: HTMLInputElement = fixture.nativeElement.querySelector('input');
        expect(first.closest('[rdxCollapsiblePanel]')?.getAttribute('hidden')).toBe(hidden);

        host.open.set(true);
        fixture.detectChanges();
        first.value = 'edited';
        host.open.set(false);
        fixture.detectChanges();
        expect(lifetime.destroyed).toBe(0);
        expect(fixture.nativeElement.querySelector('input')).toBe(first);
        expect(first.value).toBe('edited');
        expect(first.closest('[rdxCollapsiblePanel]')?.getAttribute('hidden')).toBe(hidden);

        host.options.set({ keepMounted: false, hiddenUntilFound: false });
        fixture.detectChanges();
        expect(lifetime.destroyed).toBe(1);
        expect(fixture.nativeElement.querySelector('input')).toBeNull();
    });

    it('reports the required structural directive for a bare panel', () => {
        expect(() => TestBed.createComponent(MissingOwnerHost).detectChanges()).toThrow(
            '[rdx:collapsible/panel-owner]'
        );
    });
});
