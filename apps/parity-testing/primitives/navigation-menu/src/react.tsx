import { NavigationMenu } from '@base-ui/react/navigation-menu';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../../../radix-storybook/.storybook/main.css';
import { controlled, installProbe, panelClass, triggerClass } from './contract';

const probe = installProbe();
function ReactNavigationMenu() {
    const [value, setValue] = useState<string | null>(null);
    const [defaultItem, setDefaultItem] = useState<string | null>(controlled ? 'Products' : null);
    return (
        <>
            <NavigationMenu.Root
                value={controlled ? value : undefined}
                defaultValue={defaultItem}
                onValueChange={(next, details) => {
                    const previous =
                        document.querySelector('nav button[aria-expanded="true"]')?.textContent?.trim() ?? null;
                    probe.requests.push({ value: next, reason: details.reason, previous, type: details.event.type });
                    if (probe.veto) details.cancel();
                    if (controlled && probe.accept && !details.isCanceled) setValue(next);
                }}
            >
                <NavigationMenu.List className="flex gap-4">
                    {['Products', 'Resources'].map((item) => (
                        <NavigationMenu.Item key={item} value={item}>
                            <NavigationMenu.Trigger className={triggerClass}>{item}</NavigationMenu.Trigger>
                            <NavigationMenu.Content>
                                <NavigationMenu.Link href="#destination" data-panel>
                                    {item} destination
                                </NavigationMenu.Link>
                            </NavigationMenu.Content>
                        </NavigationMenu.Item>
                    ))}
                </NavigationMenu.List>
                <NavigationMenu.Portal>
                    <NavigationMenu.Positioner>
                        <NavigationMenu.Popup className={panelClass}>
                            <NavigationMenu.Viewport />
                        </NavigationMenu.Popup>
                    </NavigationMenu.Positioner>
                </NavigationMenu.Portal>
            </NavigationMenu.Root>
            <div className="mt-24 flex gap-2">
                <button type="button" onClick={() => setDefaultItem('Products')}>
                    Replace default
                </button>
                <button type="button" onClick={() => setValue('Products')}>
                    Open Products from parent
                </button>
                <button
                    type="button"
                    onClick={() => {
                        probe.accept = true;
                    }}
                >
                    Accept requests
                </button>
                <button
                    type="button"
                    onClick={() => {
                        probe.veto = true;
                    }}
                >
                    Veto requests
                </button>
            </div>
        </>
    );
}
createRoot(document.getElementById('root')!).render(<ReactNavigationMenu />);
