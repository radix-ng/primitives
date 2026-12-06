# Avatar

An image element with a fallback for representing the user.

> Index — full source of each example is one click away in `../examples/avatar--*.md`; the whole-doc dump is in `../llms-full.txt`.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

## Features

- ✅ Native image loading, including `loading="lazy"` and responsive sources.
- ✅ Fallback part accepts any children.
- ✅ Optionally delay fallback rendering to avoid content flashing.

## Import

```typescript
import {
  RdxAvatarRootDirective,
  RdxAvatarImageDirective,
  RdxAvatarFallbackDirective
} from '@radix-ng/primitives/avatar';
```

## Anatomy

Assemble the parts: a root, the image, and a fallback shown until the image loads.

```html
<span rdxAvatarRoot>
  <img rdxAvatarImage src="..." alt="..." />
  <span rdxAvatarFallback>AB</span>
</span>
```

For avatars in long lists, set `loading="lazy"` and give the image dimensions. The browser
chooses when to fetch it. While it loads, the image keeps its layout box and the fallback
provides the visible label.

## Examples

- [Default](../examples/avatar--default.md)
- [Sizes](../examples/avatar--sizes.md)
- [Fallback](../examples/avatar--fallback.md)
- [Delayed fallback](../examples/avatar--delayed-fallback.md)

## API & styling contract

Machine-readable contracts for this primitive live in the `radix-ng` skill:
- API (selectors, inputs, outputs, two-way bindings): `references/api-contract/avatar.json`
- Styling (parts + `data-*`): `references/styling-contract/avatar.json`
