import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { cleanDefault, cleanType, generateApiContract, twoWayBindings } from './api-contract.mjs';

test('cached metadata cannot restore the API contract for a deleted primitive', (t) => {
    const workspaceRoot = mkdtempSync(join(tmpdir(), 'radix-api-contract-'));
    t.after(() => rmSync(workspaceRoot, { recursive: true, force: true }));
    const primitivesRoot = join(workspaceRoot, 'packages/primitives');
    const existing = { file: 'packages/primitives/label/src/label.ts', selector: '[rdxLabel]', name: 'Label' };
    const removed = { file: 'packages/primitives/removed/src/removed.ts', selector: '[rdxRemoved]', name: 'Removed' };
    const sourceFile = join(workspaceRoot, existing.file);
    mkdirSync(dirname(sourceFile), { recursive: true });
    writeFileSync(sourceFile, '');
    utimesSync(sourceFile, 0, 0);

    const metadataFile = join(workspaceRoot, 'apps/radix-storybook/.storybook/documentation.json');
    mkdirSync(dirname(metadataFile), { recursive: true });
    writeFileSync(metadataFile, JSON.stringify({ directives: [existing, removed] }));

    const skillsRoot = join(workspaceRoot, 'skills');
    const files = new Map();
    const write = (file, content) => files.set(file, JSON.parse(content));
    const result = generateApiContract({ workspaceRoot, primitivesRoot, skillsRoot, version: '1.0.0', write });

    assert.deepEqual(result.slugs, ['label']);
    assert.ok(files.has(join(skillsRoot, 'radix-ng/references/api-contract/label.json')));
    assert.ok(!files.has(join(skillsRoot, 'radix-ng/references/api-contract/removed.json')));
});

test('model and ordinary aliased input-output pairs publish two-way bindings', () => {
    assert.deepEqual(twoWayBindings([{ name: 'checked' }], [{ name: 'checked' }]), ['checked']);
    assert.deepEqual(
        twoWayBindings(
            [{ name: 'valueInput', bindingAlias: 'value' }],
            [{ name: 'valueChange' }, { name: 'onValueChange' }]
        ),
        ['value']
    );
    assert.deepEqual(
        twoWayBindings(
            [{ name: 'valueInput', defaultValue: "undefined, { alias: 'value' }" }],
            [{ name: 'valueChange' }]
        ),
        ['value']
    );
});

test('request outputs without the matching Angular change name do not imply two-way binding', () => {
    assert.deepEqual(twoWayBindings([{ name: 'value' }], [{ name: 'onValueChange' }]), []);
    assert.deepEqual(twoWayBindings([], [{ name: 'valueChange' }]), []);
    assert.deepEqual(twoWayBindings(), []);
});

test('aliased positioning inputs publish the effective config default and authored fallback', () => {
    const input = {
        name: 'alignInput',
        defaultValue: "undefined, { alias: 'align' }",
        jsdoctags: [{ tagName: { escapedText: 'defaultValue' }, comment: '<p>&#39;center&#39;</p>' }]
    };
    assert.equal(cleanDefault(input), "'center'");
    assert.equal(cleanDefault(input, { align: "'start'" }), "'start'");
    assert.equal(cleanDefault({ name: 'anchor', defaultValue: 'undefined' }), 'undefined');
});

test('generic Select mode metadata exposes its read type, not the transform argument', () => {
    assert.equal(cleanType('Multiple, Multiple | Exclude<BooleanInput, boolean>'), 'Multiple');
});

test('nested selection types remain intact', () => {
    assert.equal(cleanType('RdxSelectValueType<Value, Multiple>'), 'RdxSelectValueType<Value, Multiple>');
    assert.equal(cleanType('Map<string, [number, boolean]>, InputValue'), 'Map<string, [number, boolean]>');
});

test('callbacks, tuples, object shapes and string literals do not lose their commas', () => {
    for (const type of [
        '(item: Value, selected: Value) => boolean',
        'Array<(item: Value, index: number) => string>',
        '[string, number]',
        '{ first: string, second: number }',
        "'a,b' | 'c'"
    ]) {
        assert.equal(cleanType(type), type);
    }
});

test('existing boolean and number coercions still report their value type', () => {
    assert.equal(cleanType('boolean, BooleanInput'), 'boolean');
    assert.equal(cleanType('number, NumberInput'), 'number');
    assert.equal(cleanType(), '');
    assert.equal(cleanType(null), '');
});
