import { ChangeDetectionStrategy, Component, QueryList, signal, ViewChild, ViewChildren } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RdxPopper, RdxPopperContentWrapper } from '@radix-ng/primitives/popper';
import {
    createRdxPreviewCardHandle,
    RdxPreviewCardArrow,
    RdxPreviewCardOpenChange,
    RdxPreviewCardPopup,
    RdxPreviewCardPortal,
    RdxPreviewCardPortalMisuseGuard,
    RdxPreviewCardPositioner,
    RdxPreviewCardRoot,
    RdxPreviewCardTrigger,
    RdxPreviewCardViewport
} from '@radix-ng/primitives/preview-card';
import { vi } from 'vitest';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        RdxPreviewCardArrow,
        RdxPreviewCardPopup,
        RdxPreviewCardPortal,
        RdxPreviewCardPositioner,
        RdxPreviewCardRoot,
        RdxPreviewCardTrigger
    ],
    template: `
        <ng-container #root="rdxPreviewCardRoot" [(open)]="open" rdxPreviewCardRoot>
            <a href="#" rdxPreviewCardTrigger>Typography</a>

            <div *rdxPreviewCardPortal data-test-preview-card-portal rdxPreviewCardPositioner>
                <div rdxPreviewCardPopup>
                    <span rdxPreviewCardArrow></span>
                    Typography preview
                </div>
            </div>
        </ng-container>
    `
})
class TestHostComponent {
    open = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        RdxPreviewCardPopup,
        RdxPreviewCardPortal,
        RdxPreviewCardPositioner,
        RdxPreviewCardRoot,
        RdxPreviewCardTrigger
    ],
    template: `
        <ng-container
            #root="rdxPreviewCardRoot"
            [open]="open()"
            [defaultOpen]="defaultOpen()"
            (openChange)="requests.push($event)"
            (onOpenChangeComplete)="completions.push($event)"
            defaultTriggerId="default-trigger"
            rdxPreviewCardRoot
        >
            <a id="default-trigger" href="#" rdxPreviewCardTrigger>Default</a>

            <div *rdxPreviewCardPortal rdxPreviewCardPositioner>
                <div rdxPreviewCardPopup>Preview</div>
            </div>
        </ng-container>
    `
})
class DefaultOpenHostComponent {
    readonly open = signal<boolean | undefined>(undefined);
    readonly defaultOpen = signal(true);
    readonly requests: boolean[] = [];
    readonly completions: boolean[] = [];

    @ViewChild(RdxPreviewCardRoot)
    root!: RdxPreviewCardRoot;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RdxPreviewCardPopup, RdxPreviewCardPositioner, RdxPreviewCardRoot, RdxPreviewCardTrigger],
    template: `
        <ng-container #root="rdxPreviewCardRoot" rdxPreviewCardRoot>
            <a id="one" href="#" payload="one" rdxPreviewCardTrigger>One</a>
            <a id="two" href="#" payload="two" rdxPreviewCardTrigger>Two</a>

            @if (root.open()) {
                <div rdxPreviewCardPositioner>
                    <div rdxPreviewCardPopup>{{ root.payload() }}</div>
                </div>
            }
        </ng-container>
    `
})
class MultipleTriggersHostComponent {
    @ViewChild(RdxPreviewCardRoot)
    root!: RdxPreviewCardRoot;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RdxPreviewCardPopup, RdxPreviewCardPositioner, RdxPreviewCardRoot, RdxPreviewCardTrigger],
    template: `
        <a id="detached-one" [handle]="handle" href="#" payload="one" rdxPreviewCardTrigger>One</a>
        <a id="detached-two" [handle]="handle" href="#" payload="two" rdxPreviewCardTrigger>Two</a>

        <ng-container #root="rdxPreviewCardRoot" [handle]="handle" rdxPreviewCardRoot>
            @if (root.open()) {
                <div rdxPreviewCardPositioner>
                    <div rdxPreviewCardPopup>{{ root.payload() }}</div>
                </div>
            }
        </ng-container>
    `
})
class DetachedTriggersHostComponent {
    @ViewChild(RdxPreviewCardRoot)
    root!: RdxPreviewCardRoot;

    readonly handle = createRdxPreviewCardHandle();
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        RdxPreviewCardPopup,
        RdxPreviewCardPortal,
        RdxPreviewCardPositioner,
        RdxPreviewCardRoot,
        RdxPreviewCardTrigger
    ],
    template: `
        <ng-container #root="rdxPreviewCardRoot" (onOpenChangeComplete)="complete.push($event)" rdxPreviewCardRoot>
            <a [delay]="0" href="#" rdxPreviewCardTrigger>Open</a>

            <div *rdxPreviewCardPortal rdxPreviewCardPositioner>
                <div rdxPreviewCardPopup>Preview</div>
            </div>
        </ng-container>
    `
})
class LifecycleHostComponent {
    readonly complete: boolean[] = [];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        RdxPreviewCardPopup,
        RdxPreviewCardPositioner,
        RdxPreviewCardRoot,
        RdxPreviewCardTrigger,
        RdxPreviewCardViewport
    ],
    template: `
        <ng-container #root="rdxPreviewCardRoot" rdxPreviewCardRoot>
            <a id="viewport-one" href="#" payload="one" rdxPreviewCardTrigger>One</a>
            <a id="viewport-two" href="#" payload="two" rdxPreviewCardTrigger>Two</a>

            @if (root.open()) {
                <div rdxPreviewCardPositioner>
                    <div rdxPreviewCardPopup>
                        <div rdxPreviewCardViewport>
                            <div style="transition-duration: 1s">{{ root.payload() }}</div>
                        </div>
                    </div>
                </div>
            }
        </ng-container>
    `
})
class ViewportHostComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        RdxPreviewCardPopup,
        RdxPreviewCardPortal,
        RdxPreviewCardPositioner,
        RdxPreviewCardRoot,
        RdxPreviewCardTrigger
    ],
    template: `
        <ng-container
            #root="rdxPreviewCardRoot"
            [(open)]="open"
            (onOpenChange)="handleOpenChange($event)"
            rdxPreviewCardRoot
        >
            <a href="#" rdxPreviewCardTrigger>Open</a>

            <div *rdxPreviewCardPortal rdxPreviewCardPositioner>
                <div rdxPreviewCardPopup>Preview</div>
            </div>
        </ng-container>
    `
})
class PreviewCardCancelableHostComponent {
    @ViewChild(RdxPreviewCardRoot)
    root!: RdxPreviewCardRoot;

    open = false;
    cancelNextOpen = false;
    cancelNextClose = false;
    preventUnmountOnNextClose = false;
    readonly changes: RdxPreviewCardOpenChange[] = [];

    handleOpenChange(change: RdxPreviewCardOpenChange) {
        if (change.open && this.cancelNextOpen) {
            change.eventDetails.cancel();
            this.cancelNextOpen = false;
        }

        if (!change.open && this.cancelNextClose) {
            change.eventDetails.cancel();
            this.cancelNextClose = false;
        }

        if (!change.open && this.preventUnmountOnNextClose) {
            change.eventDetails.preventUnmountOnClose();
            this.preventUnmountOnNextClose = false;
        }

        this.changes.push(change);
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        RdxPreviewCardArrow,
        RdxPreviewCardPopup,
        RdxPreviewCardPositioner,
        RdxPreviewCardRoot,
        RdxPreviewCardTrigger
    ],
    template: `
        <ng-container #root="rdxPreviewCardRoot" rdxPreviewCardRoot>
            <a href="#" rdxPreviewCardTrigger>Open</a>

            @if (root.open()) {
                <div rdxPreviewCardPositioner>
                    <div rdxPreviewCardPopup>
                        Preview
                        <span rdxPreviewCardArrow></span>
                    </div>
                </div>
            }
        </ng-container>
    `
})
class PositionerDefaultsHostComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        RdxPreviewCardPopup,
        RdxPreviewCardPortal,
        RdxPreviewCardPositioner,
        RdxPreviewCardRoot,
        RdxPreviewCardTrigger
    ],
    template: `
        <ng-container #parent="rdxPreviewCardRoot" rdxPreviewCardRoot>
            <a [delay]="0" href="#" rdxPreviewCardTrigger>Parent</a>

            @if (parent.open()) {
                <div rdxPreviewCardPositioner>
                    <div rdxPreviewCardPopup>
                        <ng-container #child="rdxPreviewCardRoot" rdxPreviewCardRoot>
                            <a [delay]="0" href="#" rdxPreviewCardTrigger>Child</a>

                            <div *rdxPreviewCardPortal data-test-child-portal rdxPreviewCardPositioner>
                                <div rdxPreviewCardPopup>Child popup</div>
                            </div>
                        </ng-container>
                    </div>
                </div>
            }
        </ng-container>
    `
})
class NestedPreviewCardHostComponent {
    @ViewChildren(RdxPreviewCardRoot)
    roots!: QueryList<RdxPreviewCardRoot>;
}

function pointerEvent(type: string, pointerType = 'mouse', clientX = 0, clientY = 0) {
    const event = new Event(type, { bubbles: true });
    Object.defineProperty(event, 'pointerType', { value: pointerType });
    Object.defineProperty(event, 'clientX', { value: clientX });
    Object.defineProperty(event, 'clientY', { value: clientY });
    return event;
}

describe('PreviewCard', () => {
    let fixture: ComponentFixture<TestHostComponent>;
    let trigger: HTMLAnchorElement;
    let originalResizeObserver: typeof globalThis.ResizeObserver;

    beforeAll(() => {
        originalResizeObserver = globalThis.ResizeObserver;
        Object.defineProperty(globalThis, 'ResizeObserver', {
            configurable: true,
            value: class {
                observe() {}
                disconnect() {}
            }
        });
    });

    afterAll(() => {
        Object.defineProperty(globalThis, 'ResizeObserver', { configurable: true, value: originalResizeObserver });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [TestHostComponent] });
        fixture = TestBed.createComponent(TestHostComponent);
        fixture.detectChanges();
        trigger = fixture.nativeElement.querySelector('[rdxPreviewCardTrigger]');
    });

    it('opens on hover after the configured delay and closes on click', () => {
        vi.useFakeTimers();

        trigger.dispatchEvent(pointerEvent('pointerenter'));
        vi.advanceTimersByTime(599);
        expect(fixture.componentInstance.open).toBe(false);

        vi.advanceTimersByTime(1);
        fixture.detectChanges();

        expect(fixture.componentInstance.open).toBe(true);
        expect(trigger.hasAttribute('data-popup-open')).toBe(true);

        trigger.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.open).toBe(false);
        vi.useRealTimers();
    });

    it('opens on focus and closes on blur', () => {
        vi.useFakeTimers();

        trigger.dispatchEvent(new FocusEvent('focus'));
        vi.advanceTimersByTime(600);
        fixture.detectChanges();

        expect(fixture.componentInstance.open).toBe(true);

        trigger.dispatchEvent(new FocusEvent('blur'));
        fixture.detectChanges();

        expect(fixture.componentInstance.open).toBe(false);
        vi.useRealTimers();
    });

    it('uses defaultOpen with defaultTriggerId', () => {
        const defaultFixture = TestBed.createComponent(DefaultOpenHostComponent);
        defaultFixture.detectChanges();

        const root = defaultFixture.componentInstance.root;
        const defaultTrigger: HTMLAnchorElement = defaultFixture.nativeElement.querySelector('[rdxPreviewCardTrigger]');

        expect(root.open()).toBe(true);
        expect(root.trigger()).toBe(defaultTrigger);
        // Preview-card is supplementary content (not a dialog) — the trigger carries no dialog ARIA,
        // only the boolean open-state hook.
        expect(defaultTrigger.hasAttribute('data-popup-open')).toBe(true);
        expect(defaultTrigger.hasAttribute('aria-expanded')).toBe(false);
        expect(defaultTrigger.hasAttribute('aria-haspopup')).toBe(false);
    });

    it('keeps a controlled Preview Card closed until its parent accepts the request', () => {
        const fixture = TestBed.createComponent(DefaultOpenHostComponent);
        const host = fixture.componentInstance;
        host.open.set(false);
        fixture.detectChanges();

        const trigger: HTMLAnchorElement = fixture.nativeElement.querySelector('[rdxPreviewCardTrigger]');
        expect(host.root.open()).toBe(false);
        expect(trigger.hasAttribute('data-popup-open')).toBe(false);
        expect(host.requests).toEqual([]);

        host.root.show(trigger, 'requested', trigger.id, 'trigger-focus');
        fixture.detectChanges();
        expect(host.requests).toEqual([true]);
        expect(host.root.open()).toBe(false);
        expect(host.root.payload()).toBeUndefined();
        expect(host.completions).toEqual([]);

        host.open.set(true);
        fixture.detectChanges();
        expect(trigger.hasAttribute('data-popup-open')).toBe(true);
        expect(host.root.payload()).toBe('requested');
        expect(host.root.openChangeReason()).toBe('trigger-focus');
        expect(host.requests).toEqual([true]);
    });

    it('takes only the initial defaultOpen for an uncontrolled Preview Card', () => {
        const fixture = TestBed.createComponent(DefaultOpenHostComponent);
        const host = fixture.componentInstance;
        host.defaultOpen.set(false);
        fixture.detectChanges();

        host.defaultOpen.set(true);
        fixture.detectChanges();
        expect(host.root.open()).toBe(false);
        expect(host.requests).toEqual([]);
        expect(host.completions).toEqual([]);
    });

    it('switches active anchors between triggers inside one root', () => {
        vi.useFakeTimers();
        const multipleFixture = TestBed.createComponent(MultipleTriggersHostComponent);
        multipleFixture.detectChanges();

        const root = multipleFixture.componentInstance.root;
        const triggers: HTMLAnchorElement[] = multipleFixture.nativeElement.querySelectorAll('[rdxPreviewCardTrigger]');

        triggers[0].dispatchEvent(pointerEvent('pointerenter'));
        vi.advanceTimersByTime(600);
        multipleFixture.detectChanges();

        expect(root.open()).toBe(true);
        expect(root.trigger()).toBe(triggers[0]);
        expect(root.payload()).toBe('one');

        triggers[1].dispatchEvent(pointerEvent('pointerenter'));
        vi.advanceTimersByTime(600);
        multipleFixture.detectChanges();

        expect(root.open()).toBe(true);
        expect(root.trigger()).toBe(triggers[1]);
        expect(root.payload()).toBe('two');
    });

    it('connects detached triggers to a root through a handle', () => {
        const detachedFixture = TestBed.createComponent(DetachedTriggersHostComponent);
        detachedFixture.detectChanges();

        const root = detachedFixture.componentInstance.root;
        const triggers: HTMLAnchorElement[] = detachedFixture.nativeElement.querySelectorAll('[rdxPreviewCardTrigger]');

        detachedFixture.componentInstance.handle.open('detached-two');
        detachedFixture.detectChanges();

        expect(root.open()).toBe(true);
        expect(root.trigger()).toBe(triggers[1]);
        expect(root.payload()).toBe('two');
    });

    it('emits open completion and exposes transition lifecycle attributes', async () => {
        const lifecycleFixture = TestBed.createComponent(LifecycleHostComponent);
        lifecycleFixture.detectChanges();

        const lifecycleTrigger: HTMLAnchorElement =
            lifecycleFixture.nativeElement.querySelector('[rdxPreviewCardTrigger]');
        lifecycleTrigger.dispatchEvent(pointerEvent('pointerenter'));
        await new Promise((resolve) => setTimeout(resolve));
        lifecycleFixture.detectChanges();

        const popup: HTMLElement = document.body.querySelector('[rdxPreviewCardPopup]')!;
        expect(popup.hasAttribute('data-starting-style')).toBe(true);

        await new Promise((resolve) => setTimeout(resolve, 30));
        lifecycleFixture.detectChanges();

        expect(lifecycleFixture.componentInstance.complete).toEqual([true]);

        lifecycleTrigger.click();
        lifecycleFixture.detectChanges();

        expect(popup.hasAttribute('data-ending-style')).toBe(true);

        await new Promise((resolve) => setTimeout(resolve));
        lifecycleFixture.detectChanges();

        expect(lifecycleFixture.componentInstance.complete).toEqual([true, false]);
    });

    it('uses Base UI-aligned positioner defaults and state attributes', () => {
        vi.useFakeTimers();
        const defaultsFixture = TestBed.createComponent(PositionerDefaultsHostComponent);
        defaultsFixture.detectChanges();

        const defaultsTrigger: HTMLAnchorElement =
            defaultsFixture.nativeElement.querySelector('[rdxPreviewCardTrigger]');
        defaultsTrigger.dispatchEvent(pointerEvent('pointerenter'));
        vi.advanceTimersByTime(600);
        defaultsFixture.detectChanges();
        vi.useRealTimers();

        const positionerDebug = defaultsFixture.debugElement.query(By.directive(RdxPreviewCardPositioner));
        const positioner = positionerDebug.injector.get(RdxPreviewCardPositioner);
        const wrapper = positionerDebug.injector.get(RdxPopperContentWrapper);
        const positionerElement: HTMLElement = positionerDebug.nativeElement;
        const arrow: HTMLElement = defaultsFixture.nativeElement.querySelector('[rdxPreviewCardArrow]');

        expect(positioner.arrowPadding()).toBe(5);
        expect(positioner.collisionPadding()).toBe(5);
        expect(positioner.updatePositionStrategy()).toBe('always');
        expect(wrapper.arrowPadding()).toBe(5);
        expect(wrapper.collisionPadding()).toBe(5);
        expect(wrapper.updatePositionStrategy()).toBe('always');
        expect(positionerElement.hasAttribute('data-open')).toBe(true);
        expect(positionerElement.style.getPropertyValue('--anchor-width')).toBe('var(--radix-popper-anchor-width)');
        expect(arrow.hasAttribute('data-open')).toBe(true);

        defaultsFixture.destroy();
    });

    it('keeps a parent open while moving into a nested portaled preview card', () => {
        vi.useFakeTimers();
        const nestedFixture = TestBed.createComponent(NestedPreviewCardHostComponent);
        nestedFixture.detectChanges();

        const parentTrigger: HTMLAnchorElement = nestedFixture.nativeElement.querySelector('[rdxPreviewCardTrigger]');
        parentTrigger.dispatchEvent(pointerEvent('pointerenter'));
        vi.advanceTimersByTime(0);
        nestedFixture.detectChanges();

        const childTrigger: HTMLAnchorElement =
            nestedFixture.nativeElement.querySelectorAll('[rdxPreviewCardTrigger]')[1];
        childTrigger.dispatchEvent(pointerEvent('pointerenter'));
        vi.advanceTimersByTime(0);
        nestedFixture.detectChanges();

        const roots = nestedFixture.componentInstance.roots.toArray();
        const parentPositioner: HTMLElement = nestedFixture.nativeElement.querySelector('[rdxPreviewCardPositioner]');
        const childPopup: HTMLElement | null = document.body.querySelector(
            '[data-test-child-portal] [rdxPreviewCardPopup]'
        );

        expect(childPopup).not.toBeNull();

        parentPositioner.dispatchEvent(pointerEvent('pointerleave', 'mouse', 10, 10));
        childPopup?.dispatchEvent(pointerEvent('pointermove', 'mouse', 1000, 1000));
        vi.advanceTimersByTime(0);

        expect(roots[0].open()).toBe(true);
        nestedFixture.destroy();
    });

    it('retains previous viewport content while switching triggers', () => {
        vi.useFakeTimers();
        const viewportFixture = TestBed.createComponent(ViewportHostComponent);
        viewportFixture.detectChanges();

        const triggers: HTMLAnchorElement[] = viewportFixture.nativeElement.querySelectorAll('[rdxPreviewCardTrigger]');
        triggers[0].getBoundingClientRect = () => new DOMRect(0, 0, 40, 20);
        triggers[1].getBoundingClientRect = () => new DOMRect(100, 50, 40, 20);

        triggers[0].dispatchEvent(pointerEvent('pointerenter'));
        vi.advanceTimersByTime(600);
        viewportFixture.detectChanges();

        const popup: HTMLElement = viewportFixture.nativeElement.querySelector('[rdxPreviewCardPopup]');
        popup.getBoundingClientRect = () => new DOMRect(0, 0, 240, 120);

        triggers[1].dispatchEvent(pointerEvent('pointerenter'));
        vi.advanceTimersByTime(600);
        viewportFixture.detectChanges();

        const viewport: HTMLElement = viewportFixture.nativeElement.querySelector('[rdxPreviewCardViewport]');
        const previous: HTMLElement = viewport.querySelector('[data-previous]')!;
        const current: HTMLElement = viewport.querySelector('[data-current]')!;

        expect(viewport.getAttribute('data-activation-direction')).toBe('right down');
        expect(previous.textContent).toContain('one');
        expect(previous.getAttribute('aria-hidden')).toBe('true');
        expect(previous.hasAttribute('inert')).toBe(true);
        expect(previous.style.getPropertyValue('--popup-width')).toBe('240px');
        expect(previous.style.getPropertyValue('--popup-height')).toBe('120px');
        expect(current.textContent).toContain('two');

        previous.dispatchEvent(new Event('transitionend'));
        viewportFixture.detectChanges();

        expect(viewport.querySelector('[data-previous]')).toBeNull();
        expect(viewport.hasAttribute('data-transitioning')).toBe(false);
    });

    it('emits controlled open change details', () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            imports: [RdxPreviewCardPopup, RdxPreviewCardPositioner, RdxPreviewCardRoot, RdxPreviewCardTrigger],
            template: `
                <ng-container
                    [(open)]="open"
                    [(triggerId)]="triggerId"
                    (onOpenChange)="changes.push($event)"
                    rdxPreviewCardRoot
                >
                    <a id="controlled-one" href="#" payload="one" rdxPreviewCardTrigger>One</a>
                    <a id="controlled-two" href="#" payload="two" rdxPreviewCardTrigger>Two</a>

                    @if (open) {
                        <div rdxPreviewCardPositioner>
                            <div rdxPreviewCardPopup>Preview</div>
                        </div>
                    }
                </ng-container>
            `
        })
        class ControlledHostComponent {
            open = false;
            triggerId: string | null = null;
            readonly changes: RdxPreviewCardOpenChange[] = [];
        }

        vi.useFakeTimers();
        const controlledFixture = TestBed.createComponent(ControlledHostComponent);
        controlledFixture.detectChanges();

        const triggers: HTMLAnchorElement[] =
            controlledFixture.nativeElement.querySelectorAll('[rdxPreviewCardTrigger]');
        triggers[1].dispatchEvent(pointerEvent('pointerenter'));
        vi.advanceTimersByTime(600);
        controlledFixture.detectChanges();

        expect(controlledFixture.componentInstance.open).toBe(true);
        expect(controlledFixture.componentInstance.triggerId).toBe('controlled-two');
        expect(controlledFixture.componentInstance.changes[0].reason).toBe('trigger-hover');
        expect(controlledFixture.componentInstance.changes[0].trigger).toBe(triggers[1]);
        expect(controlledFixture.componentInstance.changes[0].eventDetails.reason).toBe('trigger-hover');
    });

    it('keeps the anchor and payload on the supplied trigger when a switch is ignored', () => {
        @Component({
            imports: [RdxPreviewCardRoot, RdxPreviewCardTrigger],
            template: `
                <div
                    #root="rdxPreviewCardRoot"
                    [triggerId]="triggerId()"
                    (triggerIdChange)="requests.push($event)"
                    defaultTriggerId="seed"
                    defaultOpen
                    rdxPreviewCardRoot
                >
                    <a id="seed" href="#" payload="Seed" rdxPreviewCardTrigger>Seed</a>
                    <a id="owned" [payload]="payload()" href="#" rdxPreviewCardTrigger>Owned</a>
                </div>
            `
        })
        class OwnedTriggerHost {
            readonly triggerId = signal('owned');
            readonly payload = signal('Owned');
            readonly requests: (string | null)[] = [];
        }

        const fixture = TestBed.createComponent(OwnedTriggerHost);
        const host = fixture.componentInstance;
        fixture.detectChanges();
        const root = fixture.debugElement.query(By.directive(RdxPreviewCardRoot)).injector.get(RdxPreviewCardRoot);
        const popper = fixture.debugElement.query(By.directive(RdxPreviewCardRoot)).injector.get(RdxPopper);
        const seed: HTMLElement = fixture.nativeElement.querySelector('#seed');
        const owned: HTMLElement = fixture.nativeElement.querySelector('#owned');
        expect(root.triggerId()).toBe('owned');
        expect(root.payload()).toBe('Owned');
        expect(popper.anchorOverride()).toBe(owned);

        root.show(seed, 'Seed', seed.id, 'trigger-hover');
        host.payload.set('Updated');
        fixture.detectChanges();
        expect(host.requests).toEqual(['seed']);
        expect(root.triggerId()).toBe('owned');
        expect(root.payload()).toBe('Updated');
        expect(popper.anchorOverride()).toBe(owned);

        host.triggerId.set('seed');
        fixture.detectChanges();
        expect(root.payload()).toBe('Seed');
        expect(popper.anchorOverride()).toBe(seed);
    });

    it('lets onOpenChange cancel an opening request', () => {
        vi.useFakeTimers();
        const cancelFixture = TestBed.createComponent(PreviewCardCancelableHostComponent);
        cancelFixture.detectChanges();

        const trigger: HTMLAnchorElement = cancelFixture.nativeElement.querySelector('[rdxPreviewCardTrigger]');
        cancelFixture.componentInstance.cancelNextOpen = true;
        trigger.dispatchEvent(pointerEvent('pointerenter'));
        vi.advanceTimersByTime(600);
        cancelFixture.detectChanges();

        expect(cancelFixture.componentInstance.open).toBe(false);
        expect(document.body.querySelector('[rdxPreviewCardPopup]')).toBeNull();
        expect(cancelFixture.componentInstance.changes[0].eventDetails.isCanceled()).toBe(true);
    });

    it('lets onOpenChange cancel a close request', () => {
        vi.useFakeTimers();
        const cancelFixture = TestBed.createComponent(PreviewCardCancelableHostComponent);
        cancelFixture.detectChanges();

        const trigger: HTMLAnchorElement = cancelFixture.nativeElement.querySelector('[rdxPreviewCardTrigger]');
        trigger.dispatchEvent(pointerEvent('pointerenter'));
        vi.advanceTimersByTime(600);
        cancelFixture.detectChanges();

        cancelFixture.componentInstance.cancelNextClose = true;
        cancelFixture.componentInstance.root.close('imperative-action', new Event('preview-card.test-close'));
        cancelFixture.detectChanges();

        expect(cancelFixture.componentInstance.open).toBe(true);
        expect(document.body.querySelector('[rdxPreviewCardPopup]')).not.toBeNull();
        expect(cancelFixture.componentInstance.changes.at(-1)?.eventDetails.isCanceled()).toBe(true);
    });

    it('keeps the portal mounted after close when preventUnmountOnClose is requested', () => {
        vi.useFakeTimers();
        const preventFixture = TestBed.createComponent(PreviewCardCancelableHostComponent);
        preventFixture.detectChanges();

        const trigger: HTMLAnchorElement = preventFixture.nativeElement.querySelector('[rdxPreviewCardTrigger]');
        trigger.dispatchEvent(pointerEvent('pointerenter'));
        vi.advanceTimersByTime(600);
        preventFixture.detectChanges();

        preventFixture.componentInstance.preventUnmountOnNextClose = true;
        preventFixture.componentInstance.root.close('imperative-action', new Event('preview-card.test-close'));
        preventFixture.detectChanges();

        expect(preventFixture.componentInstance.open).toBe(false);
        expect(document.body.querySelector('[rdxPreviewCardPopup]')).not.toBeNull();

        trigger.dispatchEvent(pointerEvent('pointerenter'));
        vi.advanceTimersByTime(600);
        preventFixture.detectChanges();
        expect(preventFixture.componentInstance.open).toBe(true);

        preventFixture.componentInstance.root.close('imperative-action', new Event('preview-card.test-close'));
        preventFixture.detectChanges();

        expect(preventFixture.componentInstance.open).toBe(false);
        expect(document.body.querySelector('[rdxPreviewCardPopup]')).toBeNull();
    });

    it('throws in dev mode when rdxPreviewCardPortal is used as an attribute instead of structurally', () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            imports: [
                RdxPreviewCardPopup,
                RdxPreviewCardPortal,
                RdxPreviewCardPortalMisuseGuard,
                RdxPreviewCardRoot,
                RdxPreviewCardTrigger
            ],
            template: `
                <ng-container rdxPreviewCardRoot>
                    <a href="#" rdxPreviewCardTrigger>Open</a>

                    <div rdxPreviewCardPortal>
                        <div rdxPreviewCardPopup>Oops</div>
                    </div>
                </ng-container>
            `
        })
        class MisuseHostComponent {}

        expect(() => {
            const misuseFixture = TestBed.createComponent(MisuseHostComponent);
            misuseFixture.detectChanges();
        }).toThrow(/structural directive/);
    });
});
