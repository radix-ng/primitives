# Installation

A quick tutorial to walk through installing the package and using your first primitive.

Radix NG supports **Angular 21 and 22**.

## Installing the packages

Use Angular CLI to add the library and its runtime peer dependencies:

```bash
ng add @radix-ng/primitives
```

The schematic updates `package.json` and installs the packages with your configured package
manager. It adds missing dependencies:

- `@angular/common` and `@angular/forms` — required by the shared runtime. The schematic uses the
  application's `@angular/core` version specifier for these packages.
- `@floating-ui/dom` — powers positioning for floating primitives (Popover, Tooltip, Select, …).
- `@internationalized/date` — powers calendar and date/time primitives.
- `@internationalized/number` — powers locale-aware number primitives.

The schematic also offers to add an **AI assistant instructions** section to your `AGENTS.md` /
`CLAUDE.md` (creating `AGENTS.md` if neither exists), so coding agents pick up the library's
docs, Agent Skills, and headless conventions automatically. Decline the prompt or pass
`--ai-setup=false` to skip it; the section is marked with
`<!-- @radix-ng/primitives:start -->` comments and is safe to edit or remove.

If you need to update `package.json` without running the package manager install, pass
`--skip-install`:

```bash
ng add @radix-ng/primitives --skip-install
```

## Nx workspaces

In an Nx Angular workspace, run the same Angular CLI schematic from the workspace root:

```bash
npx ng add @radix-ng/primitives
```

This package exposes an Angular `ng-add` schematic. If the package is already installed and you
prefer Nx generator syntax, you can run the schematic directly:

```bash
nx g @radix-ng/primitives:ng-add
```

Alternatively, run these commands in an Angular project with its dependencies installed:

```bash
angular_version=$(node -p "require('@angular/core/package.json').version")
npm install @radix-ng/primitives "@angular/common@$angular_version" "@angular/forms@$angular_version" \
  @floating-ui/dom @internationalized/date @internationalized/number
```

## Import the parts

Each primitive is published as its own secondary entry point, so you import only what you use
from `@radix-ng/primitives/<name>`:

```typescript
import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { RdxInputDirective } from '@radix-ng/primitives/input';

@Component({
    selector: 'app-root',
    imports: [RdxInputDirective],
    template: `
        <label for="firstName">First name</label>
        <input id="firstName" type="text" rdxInput />
    `
})
export class App {}

bootstrapApplication(App);
```

The primitives are headless — they carry no styles. See **Theming** for how to style the parts
via their `data-*` attributes.

## Using with an AI assistant

Building with Claude Code, Cursor, or another AI agent? Install the
[Skills](skills.md) so your assistant knows the primitive APIs, examples,
and `data-*` styling contract:

```bash
npx skills add radix-ng/primitives/skills
```
