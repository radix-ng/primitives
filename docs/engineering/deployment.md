# Builds, CI and releases

## Current configuration

Read configuration for current versions, commands and job options rather than maintaining another copy here.

| Question                                                   | Source                                                                                                          |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Development tools, dependency versions and package scripts | [Root package.json](../../package.json)                                                                         |
| Node selection and supported runtime range                 | [.nvmrc](../../.nvmrc) and root manifest `engines`                                                              |
| Library version, Angular compatibility and runtime peers   | [Library package.json](../../packages/primitives/package.json)                                                  |
| Build/release dependencies and release actions             | [nx.json](../../nx.json), [library targets](../../packages/primitives/project.json)                             |
| CI commands, required gates, platforms and matrices        | [CI workflow](../../.github/workflows/ci.yml)                                                                   |
| Dependency installation and Node setup in CI               | [Shared setup action](../../.github/actions/setup/action.yml)                                                   |
| npm publication and production documentation deployment    | [Publish](../../.github/workflows/publish.yml), [Deploy documentation](../../.github/workflows/deploy-docs.yml) |
| Site build, output, Git deployment policy and routing      | [vercel.json](../../vercel.json)                                                                                |

## CI responsibilities

CI checks formatting/lint, affected unit tests, builds and consumer template types. The SSR app participates in affected tests/builds. Contributor setup and the generated consumer bundle have their own checks; see [agent setup](agent-setup.md) and [consumer skills](consumer-skills.md).

Browser coverage is selected from changed primitive/story imports by the [affected planner](../../tools/playwright/affected.ts). Shared infrastructure, unknown changes and missing history select broad coverage. Pinned comparisons and Storybook regressions have separate jobs; their aggregate preserves the required gate when the selection is empty. Use the workflow for the current job names and engine/platform matrix, and the [comparison README](../../apps/parity-testing/README.md) for local invocation and evidence.

The [Chromatic workflow](../../.github/workflows/chromatic.yml) publishes visual changes for review. Its configured change-handling policy determines whether differences fail a run; review the dashboard for actual visual changes.

## Release process

Use `pnpm release:dry-run` to choose a bump in Nx's version menu and preview the changes. Run `pnpm release:primitives` from a clean `main` checkout and choose the bump or enter an exact version in the same menu. Either command also accepts a bump such as `patch` or an exact version such as `1.4.3` as an argument.

Nx commits the version, changelog and regenerated consumer skills, pushes the commit and the `primitives@<version>` tag, and creates the GitHub Release. The version actions and changelog options live in [nx.json](../../nx.json). Nx uses `GITHUB_TOKEN` or `GH_TOKEN` when set and can use a `gh auth` session. A fine-grained token for `radix-ng/primitives` needs **Contents: Read and write**. [Nx authentication](https://nx.dev/docs/kb/automate-github-releases#authenticating-with-github)

[Publish](../../.github/workflows/publish.yml) runs when a GitHub Release is published. It checks that the manifest matches the release tag and runs `nx release publish`, which builds the package with schematics and publishes it using npm trusted publishing with provenance. Stable versions use `latest` and proceed to documentation deployment. Prereleases use their channel, such as `rc` for `1.5.0-rc.0`, or `next` when the channel is unusable, as in `1.5.0-0`.

### Retry a release

- If the atomic Git push fails, fix the push and send the prepared commit and tag together, for example `git push --atomic origin main refs/tags/primitives@1.4.3`.
- If GitHub rejects release creation after the push, check the token used by Nx and create the GitHub Release from the existing tag and its [changelog entry](../../packages/primitives/CHANGELOG.md).
- If npm publication fails, choose **Re-run failed jobs** in the original Publish run. For a new run on a tag that contains this workflow, use `gh workflow run publish.yml --ref 'primitives@1.4.3'`. Publication skips a version already on npm and preserves the current dist-tags.
- If only documentation failed, follow the deployment retry instructions below.

## Applications and documentation

Use script aliases from the root manifest and target options from the owning project file.

| Area                    | Purpose and configuration                                                                                                                                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Storybook / public docs | [Storybook targets](../../apps/radix-storybook/project.json) define the dev port, output directory and static serving. [main.ts](../../apps/radix-storybook/.storybook/main.ts) configures the generated LLM routes. |
| SSR consumer            | [SSR targets](../../apps/radix-ssr-testing/project.json) and render specs exercise server rendering, hydration and public-template compatibility.                                                                    |
| Playground              | [Playground targets](../../apps/radix-playground/project.json) support manual consumer integration checks.                                                                                                           |
| Performance             | [Benchmark project](../../apps/radix-perf-testing/project.json) and the [performance handbook](../../apps/radix-storybook/docs/guides/performance.docs.mdx) describe real-browser measurements.                      |
| Browser regression      | [Visual regression README](../../apps/visual-regression/README.md) describes behavior checks, screenshots, baseline updates and reports.                                                                             |
| API documentation       | [TypeDoc builder](../../tools/scripts/api-doc/build.mjs) defines API-doc generation.                                                                                                                                 |

The composed site mounts Storybook at `https://radix-ng.com/docs/`. Its static generated bundle supplies `llms.txt`, `llms-full.txt`, per-page Markdown and per-primitive JSON contracts relative to that base; offline consumer skills use the same content. See [the consumer pipeline](consumer-skills.md) for generation triggers and integrity checks.

## Production documentation deployment

[Deploy documentation](../../.github/workflows/deploy-docs.yml) has two entry points.

- **Stable release.** [Publish](../../.github/workflows/publish.yml) calls it after a successful npm publication under `latest` from a stable release tag. The deployment checks out the release SHA and verifies that the checkout's package version matches the version reported by Publish.
- **Site and documentation updates.** In GitHub Actions, open **Deploy documentation**, select **Run workflow** and choose `main`. The workflow checks out the SHA selected at dispatch and requires its manifest version to match npm `latest`. Use this path for changes compatible with the published API. If `main` contains unreleased API changes, use the tagged release path for the stable site.

Both paths use the same Vercel project and production build. The project is selected through GitHub Actions secrets, and the CLI pulls its production configuration and environment variables before building.

[vercel.json](../../vercel.json) selects the generic static framework, `pnpm build-site` and output directory `dist/radix-site`. `vercel build --prod` invokes that command once: it builds Playground and Storybook, then [the composition script](../../tools/scripts/build-site.mjs) combines them with Storybook under `/docs/`. `vercel deploy --prebuilt --prod` uploads the resulting `.vercel/output` artifact without another site build. See [Vercel's build/deploy flow](https://vercel.com/docs/cli/build). Existing redirects, Playground rewrites and cache headers apply to this artifact.

Production documentation jobs are serialized. Release runs wait for npm `latest` for up to 15 minutes, polling every 30 seconds while registry availability catches up. A newer `latest` skips the release deployment. A timeout fails the job so it can be retried. Manual runs check npm `latest` once before building. Both paths recheck it immediately before upload and record a skip in the job summary if the version has changed.

Automatic Vercel Git deployments from `main` are disabled by `git.deploymentEnabled.main = false`. Pushes to `main` still run the existing CI and Chromatic workflows. Other branches retain Vercel's default preview deployment behavior; see [Vercel Git configuration](https://vercel.com/docs/project-configuration/git-configuration).

### Enable in production

Apply these steps in order; configure credentials before merging the workflow and Git deployment policy changes.

1. In Vercel, select the existing project serving `radix-ng.com`, confirm its organization and project IDs, repository root directory, `main` as the production branch, domain assignment and production environment variables. Create a Vercel token with access to that project. Add `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` as repository **GitHub Actions secrets**, available to the Publish workflow. These are separate from the production environment variables downloaded by `vercel pull`.
2. Merge the workflows and `vercel.json` together so both deployment paths use the committed Vercel build command and output directory.
3. Run **Deploy documentation** on `main` once its manifest version matches npm `latest`, or create a stable GitHub Release using `pnpm release:primitives` from a commit containing both workflows. After deployment, verify `https://radix-ng.com/docs/` and `https://radix-ng.com/playground/` against the deployment's checkout SHA.

### Retry a failed deployment

For a release, open the original **Publish** run and re-run **Deploy documentation**, or choose **Re-run failed jobs** when publication already succeeded. GitHub preserves the original SHA/ref and the successful `publish` job's outputs. For a manual deployment, dispatch **Deploy documentation** from `main` again to pick up site fixes. See [GitHub's rerun behavior](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs).

The release retry rebuilds from that release commit and checks npm `latest` again. Use a new run on a commit containing the updated workflow when deploying workflow changes.

## Environment variables and monitoring

| Secret                              | Purpose                                                 |
| ----------------------------------- | ------------------------------------------------------- |
| `CHROMATIC_PROJECT_TOKEN`           | Chromatic visual regression                             |
| `ALGOLIA_DOCSEARCH_CRAWLER_USER_ID` | Algolia crawler                                         |
| `ALGOLIA_DOCSEARCH_CRAWLER_API_KEY` | Algolia crawler                                         |
| `ALGOLIA_DOCSEARCH_API_KEY`         | Search on the documentation site                        |
| `VERCEL_TOKEN`                      | Vercel CLI authentication for the production deployment |
| `VERCEL_ORG_ID`                     | Vercel organization that owns the production project    |
| `VERCEL_PROJECT_ID`                 | Vercel project serving `radix-ng.com`                   |

The [Algolia crawler workflow](../../.github/workflows/algolia-docsearch-crawler.yml) runs on manual dispatch. Visual regressions are reviewed in Chromatic. This is a library and static documentation site, so there is no library application server to monitor.
