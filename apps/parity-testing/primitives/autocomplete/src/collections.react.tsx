import { Autocomplete } from '@base-ui/react/autocomplete';
import { useState } from 'react';
import { groups, serverResults } from './collection-data';
import { classes } from './contract';

export function ReactAutocompleteCollections() {
    const [external, setExternal] = useState<typeof groups>();
    return (
        <>
            <form>
                <Autocomplete.Root items={groups} filteredItems={external} limit={3} name="query">
                    <Autocomplete.Input data-testid="input" aria-label="Query" className={classes.input} />
                    <Autocomplete.Portal>
                        <Autocomplete.Positioner>
                            <Autocomplete.Popup className={classes.popup} data-testid="popup">
                                <Autocomplete.List>
                                    {(group: (typeof groups)[number]) => (
                                        <Autocomplete.Group key={group.label} items={group.items}>
                                            <Autocomplete.GroupLabel data-group>{group.label}</Autocomplete.GroupLabel>
                                            <Autocomplete.Collection>
                                                {(item: string) => (
                                                    <Autocomplete.Item key={item} value={item}>
                                                        {item}
                                                    </Autocomplete.Item>
                                                )}
                                            </Autocomplete.Collection>
                                        </Autocomplete.Group>
                                    )}
                                </Autocomplete.List>
                            </Autocomplete.Popup>
                        </Autocomplete.Positioner>
                    </Autocomplete.Portal>
                </Autocomplete.Root>
            </form>
            <button data-testid="server-results" type="button" onClick={() => setExternal(serverResults)}>
                Server results
            </button>
            <button data-testid="empty-results" type="button" onClick={() => setExternal([])}>
                No server results
            </button>
            <button data-testid="local-results" type="button" onClick={() => setExternal(undefined)}>
                Local results
            </button>
        </>
    );
}
