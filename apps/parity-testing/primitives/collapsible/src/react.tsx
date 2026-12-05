import { Collapsible } from '@base-ui/react/collapsible';
import { createRoot } from 'react-dom/client';
import '../../../../radix-storybook/.storybook/main.css';
import { installProbe, options, panelClass } from './contract';

const probe = installProbe();

createRoot(document.getElementById('root')!).render(
    <Collapsible.Root onOpenChange={(open) => probe.changes.push(open)}>
        <Collapsible.Trigger data-testid="trigger">Toggle</Collapsible.Trigger>
        <Collapsible.Panel {...options} className={panelClass} data-testid="panel">
            <input aria-label="Draft" defaultValue="initial" />
        </Collapsible.Panel>
    </Collapsible.Root>
);
