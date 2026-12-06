import { provideZonelessChangeDetection } from '@angular/core';
import {
    LucideBold,
    LucideCheck,
    LucideChevronDown,
    LucideChevronLeft,
    LucideChevronRight,
    LucideChevronsLeft,
    LucideChevronsRight,
    LucideChevronUp,
    LucideDot,
    LucideItalic,
    LucideLoaderCircle,
    LucideMenu,
    LucideMinus,
    LucideMountainSnow,
    LucidePlus,
    LucideSave,
    LucideStrikethrough,
    LucideTextAlignCenter,
    LucideTextAlignEnd,
    LucideTextAlignStart,
    LucideUnfoldVertical,
    LucideX,
    provideLucideIcons
} from '@lucide/angular';
import { applicationConfig, Preview } from '@storybook/angular';
import { createElement } from 'react';
import CompodocPlugin from './plugins/compodoc';

import './code-typography.css';
import { docsTocOptions, DocsTocTitle } from './docs-navigation';
import './docs-navigation.css';
import { installRdxDirectiveHighlight } from './highlight-rdx-directives';
import './rdx-directive-highlight.css';
import { light } from './themes';

installRdxDirectiveHighlight();

CompodocPlugin.init();

const preview: Preview = {
    globalTypes: {
        theme: {
            description: 'Global theme for component examples',
            toolbar: {
                title: 'Theme',
                icon: 'circlehollow',
                items: [
                    { value: 'light', title: 'Light' },
                    { value: 'dark', title: 'Dark' }
                ],
                dynamicTitle: true
            }
        }
    },

    decorators: [
        applicationConfig({
            providers: [
                provideZonelessChangeDetection(),
                provideLucideIcons(
                    LucideTextAlignCenter,
                    LucideTextAlignEnd,
                    LucideTextAlignStart,
                    LucideBold,
                    LucideCheck,
                    LucideChevronDown,
                    LucideChevronLeft,
                    LucideChevronRight,
                    LucideChevronUp,
                    LucideChevronsLeft,
                    LucideChevronsRight,
                    LucideDot,
                    LucideItalic,
                    LucideLoaderCircle,
                    LucideMenu,
                    LucideMinus,
                    LucideMountainSnow,
                    LucidePlus,
                    LucideSave,
                    LucideStrikethrough,
                    LucideUnfoldVertical,
                    LucideX
                )
            ]
        }),
        (Story, context) => {
            const theme = context.globals['theme'] === 'dark' ? 'dark' : 'light';
            const storyAnchor = `anchor--${context.id}`;
            const existAnchor = context.canvasElement.closest(`#${storyAnchor}`);
            const storyContainer = context.canvasElement.closest('.sbdocs');

            document.documentElement.setAttribute('data-theme', theme);

            /**
             * Fix for https://github.com/radix-ng/primitives/issues/220
             */
            context.canvasElement.closest('[scale]')?.setAttribute('style', 'height: auto !important;');

            if (!existAnchor && storyContainer) {
                storyContainer.id = storyAnchor;
            }

            return Story(context);
        }
    ],

    parameters: {
        docs: {
            theme: light,
            toc: {
                contentsSelector: '.sbdocs-content',
                headingSelector: 'h2, h3',
                // `.docs-story *` is Storybook's default — it keeps headings rendered *inside* a
                // story preview (e.g. Accordion demos use real <h3> headers) out of the TOC.
                // Keep it (plus the Primary block) so only MDX prose headings appear.
                ignoreSelector: '#primary, .docs-story *, .skip-toc',
                title: createElement(DocsTocTitle),
                disable: false,
                unsafeTocbotOptions: docsTocOptions
            },

            codePanel: true,
            // Drop the demo wrapper decorator from the "Show code" snippet.
            source: { excludeDecorators: true }
        },
        viewport: {
            options: {
                mobile: {
                    name: 'Mobile',
                    type: 'mobile',
                    styles: { width: '390px', height: '844px' }
                },
                tablet: {
                    name: 'Tablet',
                    type: 'tablet',
                    styles: { width: '768px', height: '1024px' }
                },
                desktop: {
                    name: 'Desktop',
                    type: 'desktop',
                    styles: { width: '1280px', height: '900px' }
                }
            }
        },
        options: {
            storySort: {
                method: 'alphabetical',
                order: [
                    'Overview',
                    ['Introduction', 'Installation'],
                    'Agents',
                    ['Getting started', 'Build with Radix NG', 'Compose components', 'Verify the result', 'Reference'],
                    'Learn',
                    [
                        'Introduction',
                        'Anatomy & parts',
                        'State & data attributes',
                        'Controlled & uncontrolled',
                        'Composition',
                        'Build a styled component'
                    ],
                    'Guides',
                    'Primitives',
                    'Utilities'
                ]
            }
        }
    },

    initialGlobals: {
        theme: 'light',
        viewport: { value: 'desktop', isRotated: false }
    },

    // `visual` opts every story into the `apps/visual-regression` per-story screenshot sweep.
    // A story (or meta) can leave the sweep with `tags: ['!visual']` — the `!` prefix removes the
    // tag, and Storybook only keeps it in `index.json` for stories that still carry it, which is
    // what `stories.visual.spec.ts` filters on. (A bare `!visual` with no global `visual` would be
    // stripped from the index and silently exclude nothing.)
    tags: ['autodocs', 'visual']
};

export default preview;
