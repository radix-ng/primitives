import { Combobox } from '@base-ui/react/combobox';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../../../radix-storybook/.storybook/main.css';
import {
    fruit,
    grouped,
    groupedAnchor,
    groups,
    installProbe,
    itemClass,
    late,
    native,
    owned,
    ownedQuery,
    popupClass,
    popupLifecycle,
    queryItems,
    serverResults
} from './contract';
import { ReactPickerLifecycle } from './popup-lifecycle.react';

const probe = installProbe();

function ReactCombobox() {
    const [value, setValue] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const [defaultValue, setDefaultValue] = useState<string | undefined>(owned ? 'Pear' : undefined);
    const [defaultOpen, setDefaultOpen] = useState(owned);
    const [defaultQuery, setDefaultQuery] = useState<string>();
    const [query, setQuery] = useState(ownedQuery ? 'owned' : undefined);
    const [external, setExternal] = useState<typeof groups>();
    return (
        <>
            <form id="owner">
                <button type="submit">Submit</button>
            </form>
            <form id="local">
                <Combobox.Root
                    inputValue={query}
                    items={ownedQuery ? queryItems : grouped ? groups : fruit}
                    filteredItems={external}
                    required={native}
                    value={owned ? value : undefined}
                    open={owned ? open : undefined}
                    defaultValue={defaultValue}
                    defaultOpen={defaultOpen}
                    defaultInputValue={defaultQuery}
                    name="fruit"
                    form="owner"
                    onValueChange={(next, details) => {
                        probe.selections.push({ value: next, reason: details.reason });
                        if (owned && next === 'Apple') details.cancel();
                        if (owned && !details.isCanceled) setValue(next);
                    }}
                    onOpenChange={(next, details) => probe.openings.push({ open: next, reason: details.reason })}
                >
                    {groupedAnchor ? (
                        <Combobox.InputGroup className="w-64" data-testid="input-group">
                            <Combobox.Input aria-label="Fruit" className="w-28 border px-2" />
                        </Combobox.InputGroup>
                    ) : (
                        <Combobox.Input aria-label="Fruit" className="border px-2" />
                    )}
                    <Combobox.Trigger aria-label="Toggle options">Toggle</Combobox.Trigger>
                    <Combobox.Portal>
                        <Combobox.Positioner data-testid="positioner">
                            <Combobox.Popup className={popupClass}>
                                {grouped ? (
                                    <Combobox.List>
                                        {(group: (typeof groups)[number]) => (
                                            <Combobox.Group key={group.label} items={group.items}>
                                                <Combobox.GroupLabel data-group>{group.label}</Combobox.GroupLabel>
                                                <Combobox.Collection>
                                                    {(item: string) => (
                                                        <Combobox.Item key={item} value={item} className={itemClass}>
                                                            {item}
                                                        </Combobox.Item>
                                                    )}
                                                </Combobox.Collection>
                                            </Combobox.Group>
                                        )}
                                    </Combobox.List>
                                ) : (
                                    <Combobox.List>
                                        {(item: string) => (
                                            <Combobox.Item key={item} value={item} className={itemClass}>
                                                {item}
                                            </Combobox.Item>
                                        )}
                                    </Combobox.List>
                                )}
                            </Combobox.Popup>
                        </Combobox.Positioner>
                    </Combobox.Portal>
                </Combobox.Root>
            </form>
            <button
                type="button"
                onClick={() => {
                    if (!late) return;
                    setDefaultValue('Apple');
                    setDefaultOpen(true);
                    setDefaultQuery('Ap');
                }}
            >
                Replace defaults
            </button>
            <button type="button" onClick={() => setQuery('edited')}>
                Replace query
            </button>
            <button type="button" onClick={() => setOpen(true)}>
                Open from parent
            </button>
            <button type="button" onClick={() => setValue('Pear')}>
                Select Pear from parent
            </button>
            <button type="button" onClick={() => setExternal(serverResults)}>
                Server results
            </button>
            <button type="button" onClick={() => setExternal([])}>
                No server results
            </button>
        </>
    );
}
createRoot(document.getElementById('root')!).render(popupLifecycle ? <ReactPickerLifecycle /> : <ReactCombobox />);
