import angular from '@analogjs/vite-plugin-angular';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig } from 'vite';

const directory = resolve('apps/radix-ssr-testing/hydration-audit');
const phase = 'runtime';
const output = resolve('dist/portal-hydration-audit');

export default defineConfig({
    root: directory,
    plugins: [
        angular({ tsconfig: resolve(directory, 'tsconfig.json') }),
        {
            name: 'portal-hydration-audit-ssr',
            generateBundle() {
                const runtime = [
                    'packages/primitives/core/src/id-generator.ts',
                    'packages/primitives/core/src/item-helpers.ts',
                    'packages/primitives/label/src/label.directive.ts',
                    'packages/primitives/progress/src/progress-root.directive.ts',
                    'packages/primitives/progress/src/progress-label.directive.ts',
                    'packages/primitives/progress/src/progress-track.directive.ts',
                    'packages/primitives/progress/src/progress-indicator.directive.ts',
                    'packages/primitives/progress/src/progress-value.directive.ts',
                    'packages/primitives/meter/src/meter-root.directive.ts',
                    'packages/primitives/meter/src/meter-label.directive.ts',
                    'packages/primitives/meter/src/meter-track.directive.ts',
                    'packages/primitives/meter/src/meter-indicator.directive.ts',
                    'packages/primitives/meter/src/meter-value.directive.ts',
                    'packages/primitives/accordion/src/accordion-root.directive.ts',
                    'packages/primitives/accordion/src/accordion-item.directive.ts',
                    'packages/primitives/accordion/src/accordion-panel.directive.ts',
                    'packages/primitives/accordion/src/accordion-panel-presence.directive.ts',
                    'packages/primitives/accordion/src/accordion-trigger.directive.ts',
                    'packages/primitives/radio/src/radio-root.directive.ts',
                    'packages/primitives/radio/src/radio-field.ts',
                    'packages/primitives/radio/src/radio-item.directive.ts',
                    'packages/primitives/radio/src/radio-item-input.directive.ts',
                    'packages/primitives/radio/src/radio-input-ref.ts',
                    'packages/primitives/radio/src/radio-indicator.directive.ts',
                    'packages/primitives/radio/src/radio-indicator-presence.directive.ts',
                    'packages/primitives/checkbox/src/checkbox-root.ts',
                    'packages/primitives/checkbox/src/checkbox-group.ts',
                    'packages/primitives/checkbox/src/checkbox-button.ts',
                    'packages/primitives/checkbox/src/checkbox-input.ts',
                    'packages/primitives/checkbox/src/checkbox-native-input.ts',
                    'packages/primitives/checkbox/src/checkbox-indicator.ts',
                    'packages/primitives/checkbox/src/checkbox-indicator-presence.ts',
                    'packages/primitives/field/src/field-root.ts',
                    'packages/primitives/field/src/field-control.ts',
                    'packages/primitives/field/src/field-description.ts',
                    'packages/primitives/field/src/field-description-ids.ts',
                    'packages/primitives/field/src/field-error.ts',
                    'packages/primitives/field/src/field-item.ts',
                    'packages/primitives/field/src/field-label.ts',
                    'packages/primitives/field/src/field-state-attributes.ts',
                    'packages/primitives/field/src/field-validity.ts',
                    'packages/primitives/field/src/field-value-missing.ts',
                    'packages/primitives/fieldset/src/fieldset-legend.ts',
                    'packages/primitives/fieldset/src/fieldset-root.ts',
                    'packages/primitives/form/src/form-root.ts',
                    'packages/primitives/collapsible/src/collapsible-root.directive.ts',
                    'packages/primitives/collapsible/src/collapsible-panel.directive.ts',
                    'packages/primitives/collapsible/src/collapsible-panel-owner-context.ts',
                    'packages/primitives/separator/src/separator.directive.ts',
                    'packages/primitives/toolbar/src/toolbar-root.ts',
                    'packages/primitives/toolbar/src/toolbar-separator.ts',
                    'packages/primitives/toast/src/toast-arrow.ts',
                    'packages/primitives/toast/src/toast-close.ts',
                    'packages/primitives/toast/src/toast-description.ts',
                    'packages/primitives/toast/src/toast-portal.ts',
                    'packages/primitives/toast/src/toast-positioner.ts',
                    'packages/primitives/toast/src/toast-provider.ts',
                    'packages/primitives/toast/src/toast-root.ts',
                    'packages/primitives/toast/src/toast-swipe.ts',
                    'packages/primitives/toast/src/toast-title.ts',
                    'packages/primitives/scroll-area/src/constants.ts',
                    'packages/primitives/scroll-area/src/utils.ts',
                    'packages/primitives/scroll-area/src/scroll-area-root.ts',
                    'packages/primitives/scroll-area/src/scroll-area-viewport.ts',
                    'packages/primitives/scroll-area/src/scroll-area-content.ts',
                    'packages/primitives/scroll-area/src/scroll-area-scrollbar.ts',
                    'packages/primitives/scroll-area/src/scroll-area-thumb.ts',
                    'packages/primitives/scroll-area/src/scroll-area-corner.ts',
                    'packages/primitives/toast/src/toast-viewport.ts',
                    'packages/primitives/popper/src/popper-arrow.ts',
                    'packages/primitives/popper/src/popper-content-wrapper.ts',

                    'packages/primitives/core/src/view-anchor.ts',
                    'packages/primitives/core/src/floating/internal-backdrop.ts',
                    'packages/primitives/presence/src/use-presence.ts',
                    'packages/primitives/portal/src/portal.ts',
                    'packages/primitives/portal/src/portal-presence.ts',
                    'packages/primitives/portal/src/move-nodes.ts',
                    'packages/primitives/portal/src/portal-context.ts',
                    'packages/primitives/floating-focus-manager/src/floating-focus-manager.ts',
                    'packages/primitives/floating-focus-manager/src/trigger-interaction.ts'
                ];
                const fixture = [
                    'app.ts',
                    'anchored-toast-view.ts',
                    'deferred-toast-view.ts',
                    'deferred-scroll-area-view.ts',
                    'lazy-view.ts',
                    'radio-view.ts',
                    'checkbox-view.ts',
                    'field-view.ts',
                    'progress-view.ts',
                    'separator-view.ts',
                    'scroll-area-view.ts',
                    'settings.ts',
                    'client.ts',
                    'server.ts',
                    'index.html'
                ].map((file) => `apps/radix-ssr-testing/hydration-audit/${file}`);
                fixture.push(
                    'apps/radix-ssr-testing/src/app/components/label/page.ts',
                    'apps/radix-ssr-testing/src/app/components/toast/page.ts'
                );
                const hashes = (files: string[]) =>
                    Object.fromEntries(
                        files.map((file) => [file, createHash('sha256').update(readFileSync(file)).digest('hex')])
                    );
                this.emitFile({
                    type: 'asset',
                    fileName: 'audit-build.json',
                    source: JSON.stringify({
                        revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
                        phase,
                        angular: JSON.parse(readFileSync('node_modules/@angular/core/package.json', 'utf8')).version,
                        runtime: hashes(runtime),
                        fixture: hashes(fixture)
                    })
                });
            },
            configurePreviewServer(server) {
                const pendingStreams = new Map<string, () => void>();
                server.middlewares.use(async (request, response, next) => {
                    const url = new URL(request.url ?? '/', `http://${request.headers.host}`);
                    const streamId = url.searchParams.get('stream');
                    if (url.pathname === '/release-stream' && request.method === 'POST' && streamId) {
                        const finish = pendingStreams.get(streamId);
                        response.statusCode = finish ? 204 : 404;
                        pendingStreams.delete(streamId);
                        finish?.();
                        return response.end();
                    }
                    if (url.pathname !== '/') return next();
                    try {
                        const document = await readFile(resolve(output, 'browser/index.html'), 'utf8');
                        const { renderAudit } = await import(pathToFileURL(resolve(output, 'server/server.mjs')).href);
                        response.setHeader('Content-Type', 'text/html; charset=utf-8');
                        const name = url.searchParams.get('case');
                        if (name?.startsWith('eager-scroll-area') || name === 'interaction-scroll-area') {
                            response.setHeader(
                                'Content-Security-Policy',
                                "style-src 'nonce-scroll-area-audit'; style-src-attr 'unsafe-inline'"
                            );
                        }
                        const html: string = await renderAudit(document, url.href);
                        if (name !== 'eager-scroll-area-stream' || !streamId) return response.end(html);

                        // Send the rendered view before the Angular transfer state in the last part.
                        const closingTag = '</portal-hydration-audit>';
                        const endOfView = html.indexOf(closingTag);
                        if (endOfView < 0) throw new Error('Missing audit view in the rendered document');
                        const split = endOfView + closingTag.length;
                        pendingStreams.set(streamId, () => response.end(html.slice(split)));
                        response.once('close', () => pendingStreams.delete(streamId));
                        response.write(html.slice(0, split));
                    } catch (error) {
                        next(error);
                    }
                });
            }
        }
    ],
    resolve: { tsconfigPaths: true },
    build: {
        outDir: resolve(output, 'browser'),
        emptyOutDir: true,
        minify: false,
        sourcemap: true
    },
    preview: { host: '127.0.0.1', port: Number(process.env.PORTAL_AUDIT_PORT ?? 4491), strictPort: true }
});
