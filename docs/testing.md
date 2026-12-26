# Testing

[AGENTS.md](../AGENTS.md#verification) specifies required checks by change type.

## Automated coverage

| Command | Coverage |
| --- | --- |
| `pnpm check` | Biome formatting, lint, and imports; Astro/Svelte/TypeScript diagnostics. No browser execution. |
| `pnpm knip` | Unused files, exports, types, and dependencies, plus packages used but not listed. Also runs as the [pre-push hook](development.md#tooling-and-file-ownership). |
| `pnpm test` | [Motion helpers](../tests/motion.test.mjs): the anchor spring never passes its target, settles, and ignores long frame gaps. |
| `pnpm test:pages` | Builds and [inspects localized HTML](../tests/localized-pages.test.mjs): routes, metadata, anchors, photos, the contact email link, and redirect files. |
| `pnpm test:deployments` | [Deployment reporting](../tests/deployments.test.mjs): real build results, preview/production labels, failures, retries, reruns, and rejection of stale or untrusted checks. GitHub is mocked; no deployment is created. |
| `pnpm test:release` | [Release safeguards](../tests/release.test.mjs): version/changelog agreement, cumulative notes, deployment retries, both languages, stale commits, immutable tags, and reruns. GitHub and HTTP are mocked; nothing is published. |

HTML assertions do not prove hydration, language-switch persistence, or hosting
HTTP redirects.

Page checks also verify build metadata on every content route and, in preview
builds only, the compact footer version with its translated tooltip. To exercise Cloudflare's
production and preview branches locally,
run `pnpm test:pages` with `CF_PAGES_BRANCH=prod` or `CF_PAGES_BRANCH=dev` and
`CF_PAGES_COMMIT_SHA` set to a full commit SHA. Release mocks do not prove the live
GitHub/Cloudflare integration; verify the first development milestone and approved
production release using the [release guide](deployment.md#versioning-and-automation).

## Browser checks

There is no automated browser suite. Use `agent-browser` with compact snapshots
for functional checks and a rendering browser for visual checks.

After contact or navigation changes, check both languages on desktop and mobile:

- Switch language and check the
  [navigation persistence contract](architecture.md#state-across-navigation).
- Exercise keyboard controls and reduced motion for affected interactions.
- Timed motion (spring, reveals, view transitions) only runs while the
  browser renders frames: read durations from `document.getAnimations()` in a
  headless `agent-browser` session, not in a hidden pane.
