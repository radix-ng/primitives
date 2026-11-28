import { DirectionProvider } from '@base-ui/react/direction-provider';
import { ScrollArea } from '@base-ui/react/scroll-area';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { bothAxes, items, measureOverflow, resize, rtl, scenario } from './contract';

function ScrollAreaFixture() {
    const direction = rtl ? 'rtl' : 'ltr';
    const [growing, setGrowing] = useState(false);
    const [wide, setWide] = useState(false);
    const className = [
        'frame',
        (bothAxes || growing) && 'both-axes',
        wide && 'wide-frame',
        scenario === 'short-track' && 'short-track',
        scenario === 'snap' && 'snap'
    ]
        .filter(Boolean)
        .join(' ');
    return (
        <DirectionProvider direction={direction}>
            <input aria-label="Before" />
            <ScrollArea.Root className={className} dir={direction}>
                <ScrollArea.Viewport className="viewport" data-testid="viewport">
                    <ScrollArea.Content>
                        {(resize && !growing ? items.slice(0, 1) : items).map((item) => (
                            <div className="item" key={item}>
                                {item}
                            </div>
                        ))}
                    </ScrollArea.Content>
                    {measureOverflow && (
                        <>
                            <span className="overflow-probe" data-testid="default-distance" />
                            <span className="overflow-probe inherit-distance" data-testid="explicit-distance" />
                        </>
                    )}
                </ScrollArea.Viewport>
                <ScrollArea.Scrollbar className="track" data-testid="vertical-track">
                    <ScrollArea.Thumb className="thumb" data-testid="vertical-thumb" />
                </ScrollArea.Scrollbar>
                <ScrollArea.Scrollbar
                    className="track"
                    data-testid="horizontal-track"
                    orientation="horizontal"
                    keepMounted={resize}
                >
                    <ScrollArea.Thumb className="thumb" data-testid="horizontal-thumb" />
                </ScrollArea.Scrollbar>
                <ScrollArea.Corner className="corner" data-testid="corner" />
            </ScrollArea.Root>
            <input aria-label="After" />
            {resize && (
                <>
                    <button type="button" onClick={() => setGrowing(!growing)}>
                        Toggle content size
                    </button>
                    <button type="button" onClick={() => setWide(!wide)}>
                        Toggle viewport width
                    </button>
                </>
            )}
        </DirectionProvider>
    );
}

createRoot(document.getElementById('root')!).render(<ScrollAreaFixture />);
