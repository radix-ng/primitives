import { Popover } from '@base-ui/react/popover';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../../../radix-storybook/.storybook/main.css';
import { exitClass, heldExitClass } from '../../../shared/lifecycle';
import { config, installProbe, classes as s } from './contract';

const settings = config();
const trace = installProbe('react');
function ReactPopover() {
    const actions = useRef<Popover.Root.Actions | null>(null);
    const closes = useRef(0);
    const lateHold = useRef<(() => void) | undefined>(undefined);
    const [open, setOpen] = useState<boolean | undefined>(settings.name === 'parent-owned' ? false : undefined);
    const [defaultOpen, setDefaultOpen] = useState(
        settings.name === 'parent-owned' || settings.name === 'trigger-id-ownership'
    );
    const [triggerId, setTriggerId] = useState<string | undefined>(
        settings.name === 'trigger-id-ownership' ? 'secondary-trigger' : undefined
    );
    const [wide, setWide] = useState(false),
        [moved, setMoved] = useState(false);
    useEffect(() => {
        const command = (event: KeyboardEvent) => {
            if (['F8', 'F9', 'F10'].includes(event.key)) {
                event.preventDefault();
                if (event.key === 'F8') actions.current?.close();
                if (event.key === 'F9') actions.current?.unmount();
                if (event.key === 'F10') lateHold.current?.();
            }
            if (event.key === 'F3' && settings.name === 'parent-owned') {
                const request = trace.probe.changes.at(-1);
                if (request && !request.canceled) setOpen(request.open);
            }
            if (event.key === 'F4' && settings.name === 'late-default') setDefaultOpen(true);
            if (event.key === 'F7' && settings.name === 'trigger-id-ownership') setTriggerId('primary-trigger');
            if (event.key === 'F2') {
                event.preventDefault();
                setWide((v) => !v);
            }
            if (event.key === 'F6') {
                event.preventDefault();
                setMoved((v) => !v);
            }
        };
        document.addEventListener('keydown', command);
        return () => document.removeEventListener('keydown', command);
    }, []);
    return (
        <div className={settings.scrolling ? s.shell : 'contents'} data-testid="scroller">
            <div
                className={
                    (settings.scrolling ? 'm-16 ' : 'fixed start-24 top-24 ') +
                    s.form +
                    (wide ? ' w-80!' : '') +
                    (moved ? ' translate-x-8 translate-y-4' : '')
                }
                data-testid="layout"
            >
                <button
                    className={s.trigger}
                    onClick={() => trace.probe.activations++}
                    data-testid="outside"
                    type="button"
                >
                    Outside
                </button>
                <Popover.Root
                    actionsRef={actions}
                    modal={settings.modal}
                    open={open}
                    defaultOpen={defaultOpen}
                    triggerId={triggerId}
                    defaultTriggerId={settings.name === 'trigger-id-ownership' ? 'primary-trigger' : undefined}
                    onOpenChange={(open, details) => {
                        if (!open && ++closes.current === 1) {
                            const lifecycle = settings.lifecycle;
                            lateHold.current = details.preventUnmountOnClose;
                            if (lifecycle?.deferred || lifecycle?.canceled) details.preventUnmountOnClose();
                            if (lifecycle?.canceled) details.cancel();
                        }
                        if ((open && settings.name === 'cancel-open') || (!open && settings.name === 'cancel-close'))
                            details.cancel();
                        trace.change(open, details.reason, details.isCanceled, details.event, details.trigger);
                    }}
                    onOpenChangeComplete={trace.complete}
                >
                    <Popover.Trigger
                        className={s.trigger}
                        disabled={settings.disabled}
                        id="primary-trigger"
                        data-testid="primary"
                    >
                        Open details
                    </Popover.Trigger>
                    {(settings.name === 'switch-trigger' || settings.name === 'trigger-id-ownership') && (
                        <Popover.Trigger
                            className={s.trigger + (settings.name === 'trigger-id-ownership' ? ' w-32' : '')}
                            id="secondary-trigger"
                            data-testid="secondary"
                        >
                            Other details
                        </Popover.Trigger>
                    )}
                    <Popover.Portal keepMounted={settings.lifecycle?.keepMounted ?? false}>
                        {settings.modal === true && <Popover.Backdrop className="fixed inset-0 z-40" />}
                        <Popover.Positioner
                            className="z-50"
                            disableAnchorTracking={settings.frozen}
                            sideOffset={5}
                            align="start"
                            collisionPadding={5}
                            data-testid="positioner"
                        >
                            <Popover.Popup
                                className={
                                    s.popup +
                                    (settings.lifecycle?.animated
                                        ? settings.lifecycle.late
                                            ? heldExitClass
                                            : exitClass
                                        : '')
                                }
                                initialFocus={settings.initialFocus}
                                data-testid="popup"
                            >
                                <Popover.Title>Details</Popover.Title>
                                <Popover.Description>Edit the note, then close.</Popover.Description>
                                <label htmlFor="note">Note</label>
                                <input className={s.input} id="note" data-testid="field" defaultValue="draft" />
                                <Popover.Close className={s.trigger} data-testid="close">
                                    Close
                                </Popover.Close>
                            </Popover.Popup>
                        </Popover.Positioner>
                    </Popover.Portal>
                </Popover.Root>
                <button className={s.trigger} data-testid="after" type="button">
                    After
                </button>
            </div>
            {settings.scrolling && <div className="h-[700px]" aria-hidden="true" />}
        </div>
    );
}
createRoot(document.getElementById('root')!).render(<ReactPopover />);
