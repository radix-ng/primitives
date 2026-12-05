import { Autocomplete } from '@base-ui/react/autocomplete';
import { Combobox } from '@base-ui/react/combobox';
import { useRef, useState } from 'react';
import { installProbe, popupClass, popupLifecycle } from './contract';

export function ReactPickerLifecycle() {
    const [probe] = useState(installProbe);
    const Parts = popupLifecycle?.autocomplete ? Autocomplete : Combobox;
    const actions = useRef<Combobox.Root.Actions | null>(null);
    const initial = useRef<HTMLButtonElement>(null);
    const final = useRef<HTMLButtonElement>(null);

    return (
        <>
            <button data-testid="final" ref={final} type="button">
                After close
            </button>
            <Parts.Root
                items={['Apple']}
                modal
                actionsRef={actions}
                onOpenChange={(open, details) => {
                    if (!open) details.preventUnmountOnClose();
                }}
                onOpenChangeComplete={(open) => probe.completions.push(open)}
            >
                <Parts.Trigger data-testid="trigger">Options</Parts.Trigger>
                <Parts.Portal keepMounted={popupLifecycle?.retain}>
                    <Parts.Positioner>
                        <Parts.Popup
                            className={popupClass}
                            data-testid="popup"
                            initialFocus={(interaction) => {
                                probe.initialFocus.push(interaction);
                                return initial.current;
                            }}
                            finalFocus={(interaction) => {
                                probe.finalFocus.push(interaction);
                                return final.current;
                            }}
                        >
                            <button data-testid="initial" ref={initial} type="button">
                                Popup action
                            </button>
                            <Parts.Input data-testid="input" aria-label="Search" />
                            <Parts.List>
                                <Parts.Item value="Apple">Apple</Parts.Item>
                            </Parts.List>
                        </Parts.Popup>
                    </Parts.Positioner>
                </Parts.Portal>
                <button data-testid="release" onClick={() => actions.current?.unmount()} type="button">
                    Finish exit
                </button>
            </Parts.Root>
        </>
    );
}
