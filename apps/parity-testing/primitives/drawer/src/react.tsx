import { Drawer } from '@base-ui/react/drawer';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../../../radix-storybook/.storybook/main.css';
import { controlled, installProbe, points, popupClass, startingPoint, viewportClass } from './contract';

const probe = installProbe();
function ReactDrawer() {
    const [snapPoint, setSnapPoint] = useState<Drawer.Root.SnapPoint | null>(startingPoint);
    const [defaultPoint, setDefaultPoint] = useState<Drawer.Root.SnapPoint>('280px');
    return (
        <Drawer.Root
            snapPoint={controlled ? snapPoint : undefined}
            defaultSnapPoint={defaultPoint}
            snapPoints={points}
            snapToSequentialPoints
            onSnapPointChange={(value, details) => {
                probe.requests.push({ value, reason: details.reason });
                if (probe.veto) details.cancel();
                if (controlled && probe.accept && !details.isCanceled) setSnapPoint(value);
            }}
        >
            <Drawer.Trigger>Open drawer</Drawer.Trigger>
            <button type="button" onClick={() => setDefaultPoint('160px')}>
                Replace default
            </button>
            <Drawer.Portal>
                <Drawer.Viewport className={viewportClass}>
                    <Drawer.Popup
                        className={
                            popupClass +
                            ' [transform:translateY(calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)))]'
                        }
                    >
                        <Drawer.Title>Snap drawer</Drawer.Title>
                        <div className="p-3" data-handle>
                            Drag here
                        </div>
                        <Drawer.Close>Close drawer</Drawer.Close>
                        <button
                            type="button"
                            onClick={() => {
                                probe.accept = true;
                            }}
                        >
                            Accept snaps
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                probe.veto = true;
                            }}
                        >
                            Veto snaps
                        </button>
                    </Drawer.Popup>
                </Drawer.Viewport>
            </Drawer.Portal>
        </Drawer.Root>
    );
}
createRoot(document.getElementById('root')!).render(<ReactDrawer />);
