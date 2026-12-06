import { formatDiagnostics, performCompilation, readConfiguration } from '@angular/compiler-cli';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const workspace = fileURLToPath(new URL('../../', import.meta.url));

for (const name of ['select', 'combobox-autocomplete']) {
    checkFixture(name);
}

function checkFixture(family) {
    const fixture = resolve(workspace, 'tools/typecheck', family);
    const config = readConfiguration(resolve(fixture, 'tsconfig.json'));
    const errors = (diagnostics) =>
        diagnostics.filter((diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error);

    function compile(rootNames) {
        return errors(performCompilation({ rootNames, options: config.options }).diagnostics);
    }

    const positiveErrors = [...errors(config.errors), ...compile(config.rootNames)];
    if (positiveErrors.length) {
        throw new Error(`Valid ${family} consumers must compile:\n${formatDiagnostics(positiveErrors)}`);
    }

    const negativeFile = resolve(fixture, 'negative.ts');
    const source = readFileSync(negativeFile, 'utf8');
    const markers = [...source.matchAll(/<!-- @expect-error ([\w-]+) -->/g)];
    const expectations = markers.map((match, index) => ({
        name: match[1],
        start: match.index + match[0].length,
        end: markers[index + 1]?.index ?? source.indexOf('`', match.index + match[0].length)
    }));
    const negativeErrors = compile([...config.rootNames, negativeFile]);
    const seen = new Set();
    const unexpected = [];
    for (const diagnostic of negativeErrors) {
        const name =
            diagnostic.file?.fileName === negativeFile && diagnostic.start !== undefined
                ? expectations.find((item) => diagnostic.start >= item.start && diagnostic.start < item.end)?.name
                : undefined;
        if (name && [2322, 2339, 2345, 2739, 2740].includes(diagnostic.code)) {
            seen.add(name);
        } else {
            unexpected.push(diagnostic);
        }
    }
    const missing = expectations.map((item) => item.name).filter((name) => !seen.has(name));
    if (unexpected.length || missing.length) {
        throw new Error(
            `${family} type contract failed. Missing errors: ${missing.join(', ')}\n${formatDiagnostics(unexpected)}`
        );
    }
    console.log(`${family} AOT contract: valid consumers compile; ${seen.size} invalid bindings are rejected.`);
}
