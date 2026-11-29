# Getting started

#### Give a coding agent context to build and verify your own Angular UI components.

Radix NG is a headless library. Its skills help an agent build your application's components on top
of the primitives while preserving their behavior. Your application supplies the appearance.

- **Installing skills gives the agent context:** documentation, versioned API contracts and example
  source from `radix-ng` and `radix-ng-examples`.
- **Assigning a UI task should produce application code:** your own standalone Angular component,
  such as `AppSelect`, integrated with your styles and chosen forms approach, plus a report of the
  checks performed and their results.

Installing skills does not create components. You can start with one component and a chosen styling
approach; a finished design system is not a prerequisite.

| Responsibility   | What it supplies                                                               |
| ---------------- | ------------------------------------------------------------------------------ |
| Radix NG         | Headless primitives, state, composition and interaction mechanisms.            |
| Skills           | Instructions for using the API, example source and documented checks to adapt. |
| Your application | Visual tokens, CSS, the product API of wrappers, content and business logic.   |

Skills provide context, not a guarantee of correctness. Compile and test the assembled UI in your
application, and support keyboard, focus and accessibility claims with the checks you actually ran.

## Install the consumer skills

Install the library using the [installation guide](../overview/installation.md), then
install the two consumer skills:

```bash
npx skills add radix-ng/primitives/skills
```

With pnpm, use `pnpm dlx skills add radix-ng/primitives/skills`. Select the coding agent and scope
offered by the installer. The `/skills` source path distributes the consumer bundle; the repository's
`.agents/skills` directory contains contributor workflows instead.

- `radix-ng` explains API lookup, styling, forms and composition.
- `radix-ng-examples` indexes documented examples and bundles their source offline.

Ask your agent to use both skills explicitly if it does not select them automatically. Find their
installed folders before following the relative reference paths in these guides.

## Check the installed version

In your application, inspect the resolved library version, for example:

```bash
pnpm list @radix-ng/primitives --depth 0
```

Compare it with `version` in `radix-ng/references/api-contract/<slug>.json` and
`radix-ng/references/styling-contract/<slug>.json`. Example shards also carry a generation stamp.
The bundle's version is the source package version, not a certification that it matches your app.

**The installed package wins.** When versions differ, inspect its exported declarations and `.d.ts`
files before applying an example. Check the installed package's peer ranges and confirm that
`@angular/common` and `@angular/forms` match the app's `@angular/core` version. Use the
[installation guide](../overview/installation.md) to resolve missing peers.
Use documentation from the matching release when available, and let Angular's template compiler
verify selectors, inputs, outputs and value types. Current online docs can be newer than your install.

## Start with a bounded prompt

```text
Use the radix-ng and radix-ng-examples skills.

Task: create our AppSelect on Radix NG for [route or use case].
Interaction: [selection mode, options, labels, value and disabled/read-only behavior].
Appearance: [project tokens and CSS/Tailwind conventions, or the chosen styling approach].
Forms: [the project's form strategy, or explicit value bindings if no forms are needed].
Acceptance: [expected value updates, validation, keyboard selection, closing and focus return].

First identify the installed @radix-ng/primitives and Angular versions.
Read the relevant per-primitive API and styling contracts and the closest example.
If the bundle version differs, verify the API against installed exports and types.
Use standalone components and preserve the documented DI and projection boundaries.
Implement the component and integrate it with this application's styles and forms.
Compile the application's Angular templates, then check the acceptance criteria.
Return the implementation and integration changes, the commands/checks run and their results,
and anything still unverified. Do not claim a check passed if it was not run.
```

Replace the bracketed requirements with your choices. See
[Build with Radix NG](build-with-radix-ng.md) for the expected AppSelect
deliverable. Prefer one interaction you can run and inspect before expanding the page.

## Separate runtime experiment

The [Agent Playground](https://www.radix-ng.com/playground/agents/) is a runtime experiment for
inspecting and interacting with controls in a running demo. Try a built-in command in the browser
or follow the local Codex setup. Use the consumer skills above to build components in your application.

## Continue

- [Build with Radix NG](build-with-radix-ng.md): select a primitive and example.
- [Compose components](compose-components.md): wrappers, forms and overlays.
- [Verify the result](verify-the-result.md): checks and four reproducible tasks.
- [Reference](reference.md): contracts, Markdown and LLM exports.
