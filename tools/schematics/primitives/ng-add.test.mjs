import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// Run after pnpm primitives:build:schematics to exercise the distributed collection.
const distribution = new URL('../../../dist/primitives/', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('package.json', distribution), 'utf8'));

async function configure(dependencies, aiSetup = true) {
    const runner = new SchematicTestRunner(
        '@radix-ng/primitives',
        fileURLToPath(new URL('schematics/collection.json', distribution))
    );
    const tree = new HostTree();
    tree.create('package.json', JSON.stringify({ dependencies }));
    return runner.runSchematic('ng-add', { skipInstall: true, aiSetup }, tree);
}

for (const angularVersion of ['^21.2.0', '22.3.0']) {
    test(`ng add installs the required peers for Angular core ${angularVersion}`, async () => {
        const result = await configure({ '@angular/core': angularVersion });
        assert.deepEqual(JSON.parse(result.readText('package.json')).dependencies, {
            ...manifest.peerDependencies,
            '@angular/common': angularVersion,
            '@angular/core': angularVersion,
            '@angular/forms': angularVersion
        });
        assert.ok(result.readText('AGENTS.md').includes('`@angular/common` and `@angular/forms`'));
    });
}

test('ng add preserves existing Angular versions and honors the agent instructions opt-out', async () => {
    const angular = {
        '@angular/common': '~21.2.0',
        '@angular/core': '^21.2.0',
        '@angular/forms': '~21.2.0'
    };
    const result = await configure(angular, false);

    const { dependencies } = JSON.parse(result.readText('package.json'));
    for (const [name, version] of Object.entries(angular)) assert.equal(dependencies[name], version);
    assert.equal(result.exists('AGENTS.md'), false);
});
