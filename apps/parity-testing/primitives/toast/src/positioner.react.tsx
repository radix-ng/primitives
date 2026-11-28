import { Toast } from '@base-ui/react/toast';
import { useRef, useState } from 'react';
import { explicitPlacement, initialPlacement, nextPlacement, notification, positionedId } from './contract';

export function ToastPositionerFixture() {
    const manager = Toast.useToastManager();
    const first = useRef<HTMLDivElement>(null);
    const second = useRef<HTMLDivElement>(null);
    const [override, setOverride] = useState(false);
    const explicit = override ? { anchor: first.current, ...explicitPlacement } : undefined;

    return (
        <>
            <div ref={first} data-testid="anchor-first" />
            <div ref={second} data-testid="anchor-second" />
            <button
                type="button"
                onClick={() =>
                    manager.add({
                        ...notification(positionedId, 'Anchored', 0),
                        positionerProps: { anchor: first.current, ...initialPlacement }
                    })
                }
            >
                Show anchored notification
            </button>
            <button
                type="button"
                onClick={() =>
                    manager.update(positionedId, { positionerProps: { anchor: second.current, ...nextPlacement } })
                }
            >
                Retarget placement
            </button>
            <button
                type="button"
                onClick={() => manager.update(positionedId, { positionerProps: { anchor: second.current } })}
            >
                Reset placement
            </button>
            <button type="button" onClick={() => setOverride(!override)}>
                Toggle explicit placement
            </button>

            <Toast.Portal>
                <Toast.Viewport data-testid="viewport">
                    {manager.toasts.map((toast) => (
                        <Toast.Positioner key={toast.id} toast={toast} {...explicit} data-testid="positioner">
                            <Toast.Root toast={toast} data-testid={toast.id} data-toast>
                                <Toast.Title data-title />
                                <Toast.Close data-testid="close-positioned">Dismiss</Toast.Close>
                            </Toast.Root>
                        </Toast.Positioner>
                    ))}
                </Toast.Viewport>
            </Toast.Portal>
        </>
    );
}
