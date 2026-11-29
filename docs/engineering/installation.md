# Installation and runtime dependencies

Consumer install commands and Nx workspace variants live in the [public installation guide](../../apps/radix-storybook/docs/overview/installation.docs.mdx).

- Declare runtime imports as peers in the [library manifest](../../packages/primitives/package.json).
  A static import from a published entry requires a mandatory peer. The shared Core entry requires
  `@angular/common`, `@angular/core` and `@angular/forms`.
- The [ng-add schematic](../../packages/primitives/schematics/ng-add/index.ts) reads required peers
  from the packed manifest and uses the app's `@angular/core` version specifier for missing Angular
  packages. Keep the [root manifest](../../package.json) and the public installation guide aligned
  with the library manifest.
- Verify the packed library in a fresh project with ordinary peer resolution. A workspace install
  can supply missing packages through its root and hide an incomplete peer declaration.
- See [owned CDK replacements](cdk-migration.md) for migration rationale and utility equivalents.

Run the schematic tests against the built collection:

```bash
pnpm primitives:build:schematics
node --test tools/schematics/primitives/ng-add.test.mjs
```
