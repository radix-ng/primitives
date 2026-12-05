import { Avatar } from '@base-ui/react/avatar';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../../../radix-storybook/.storybook/main.css';
import { initialSrc, installProbe, mode } from './contract';

const probe = installProbe();

function ReactAvatar() {
    const [src, setSrc] = useState(initialSrc);
    return (
        <>
            <button type="button" onClick={() => setSrc('/avatar-fixture/replaced.svg')}>
                Replace image
            </button>
            <img src="/avatar-fixture/eager.svg" width="32" height="32" alt="Eager control" />
            {mode === 'lazy-scroll' && <div className="h-[12000px]" />}
            <Avatar.Root className="relative inline-grid size-8" data-testid="avatar">
                <Avatar.Image
                    className="absolute inset-0"
                    src={src}
                    loading={mode === 'lazy-scroll' ? 'lazy' : 'eager'}
                    onLoadingStatusChange={(status) => probe.statuses.push(status)}
                    data-testid="image"
                    width="32"
                    height="32"
                    alt="Ada"
                    keepMounted
                />
                <Avatar.Fallback data-testid="fallback">A</Avatar.Fallback>
            </Avatar.Root>
        </>
    );
}

createRoot(document.getElementById('root')!).render(<ReactAvatar />);
