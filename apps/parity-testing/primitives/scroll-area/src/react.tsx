import { DirectionProvider } from '@base-ui/react/direction-provider';
import { ScrollArea } from '@base-ui/react/scroll-area';
import { createRoot } from 'react-dom/client';
import { bothAxes, items, rtl, scenario } from './contract';

function ScrollAreaFixture() {
    const direction = rtl ? 'rtl' : 'ltr';
    const className = [
        'frame',
        bothAxes && 'both-axes',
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
                        {items.map((item) => (
                            <div className="item" key={item}>
                                {item}
                            </div>
                        ))}
                    </ScrollArea.Content>
                </ScrollArea.Viewport>
                <ScrollArea.Scrollbar className="track" data-testid="vertical-track">
                    <ScrollArea.Thumb className="thumb" data-testid="vertical-thumb" />
                </ScrollArea.Scrollbar>
                <ScrollArea.Scrollbar className="track" data-testid="horizontal-track" orientation="horizontal">
                    <ScrollArea.Thumb className="thumb" data-testid="horizontal-thumb" />
                </ScrollArea.Scrollbar>
                <ScrollArea.Corner className="corner" data-testid="corner" />
            </ScrollArea.Root>
            <input aria-label="After" />
        </DirectionProvider>
    );
}

createRoot(document.getElementById('root')!).render(<ScrollAreaFixture />);
