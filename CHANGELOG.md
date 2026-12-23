# Changelog

All notable changes to Ensemble are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

The tag-driven release workflow reads the `## [<version>]` section for the
version in `package.json` and uses it as the GitHub release body. A version
without a non-empty section is refused by the release preflight. `0.1.0` is the
first stable 0.x release; `0.1.0-rc.2` and `0.1.0-rc.3` remain the public
prerelease history.

## [Unreleased]

- No package release is pending. `0.1.2` is the current stable release;
  prereleases remain under the npm `next` tag.

### Documentation site

- Adds an animated landing page at `https://heyimteee.github.io/ensemble/`. It
  has no framework, web fonts, or external requests, and reduced motion shows
  the final state.
- Moves the documentation to `https://heyimteee.github.io/ensemble/docs/`.
  Every previous `/ensemble/<page>` URL redirects to its `/ensemble/docs/<page>`
  home, and the docs theme now uses the Ensemble brand colours with dark mode
  as the default.
- Adds scroll-driven scenes to the landing page. In the first, four separate
  sessions collapse into one group chat. "How it works" becomes a pinned
  horizontal track on wide screens and a drawn timeline on phones, and the
  closing headline assembles letter by letter. Fixes an empty gap in the
  "Local by design" tile on narrow screens.

## [0.1.2] - 2026-12-10

Dependency patch. Upgrades the TUI runtime to OpenTUI 0.9.17 so published
installs no longer resolve the vulnerable `glob`/`minimatch` chain through
`babel-plugin-module-resolver`.

### Changed

- `@opentui/core` and `@opentui/solid` move from 0.7.0 to 0.9.17.
- `solid-js` moves from 1.9.12 to 1.9.20, and `babel-preset-solid` moves from
  1.9.12 to 1.9.19.
- The development `@opencode/plugin` dependency moves from 2.2.1 to 2.3.0.
- A fresh consumer install of `@opentui/solid@0.9.17` no longer resolves
  `babel-plugin-module-resolver`, `glob@9.3.5`, or `minimatch@8.0.7`, and
  `npm audit --omit=dev` reports 0 vulnerabilities.

### Unchanged

- No Ensemble API, storage, permission, or supported-host behavior changed.
- Supported hosts remain OpenCode 2.2.6, 2.2.7, and 2.3.0 on Linux/tmux, with
  Node 22.23.4 or newer.

### Verified

- `npm run verify` passes with 2,189 tests on Node 22.23.4, 24.22.1, and
  26.12.1.
- `npm run docs:check` passes.
- The fake E2E matrix and size matrix pass on the supported Linux host.
- macOS native-first (18/18), Vera regression (39/39), and tool-surface checks
  pass on Node 26.12.1 with OpenCode 2.3.0.

## [0.1.1] - 2026-11-17

Documentation and npm presentation patch. The runtime is identical to `0.1.0`.

### Changed

- The README uses the official Ensemble logo and current full-window captures.
- Current install, version, support, and operations pages point at `0.1.1`.
- The VitePress site, generated reference, and evidence index are published
  from this release commit.

### Unchanged

- No runtime, API, TUI, permission, storage, or supported-host behavior changed.
- Supported hosts remain OpenCode 2.2.6, 2.2.7, and 2.3.0 on Linux/tmux, with
  Node 22.23.4 or newer.

### Verified

- `npm run verify`, full `docs:check`, and the docs-site build pass.
- The full 186-route site review found no layout, asset, console, network, or
  axe WCAG A/AA violations.
- The packed-install quickstart reaches a `REPLIED` work item.

## [0.1.0] - 2026-11-17

First stable 0.x release. The runtime is identical to `0.1.0-rc.3`; this is the
promotion of the validated release candidate to the default npm channel.

### Changed

- npm `latest` moves to `0.1.0`. The prerelease channel `next` remains at
  `0.1.0-rc.3`.
- No API or behavior change from `0.1.0-rc.3`.

### Verified

- Required CI green across OpenCode 2.2.6, 2.2.7, and 2.3.0, and Node
  22.23.4/24.22.1/26.12.1.
- 4-hour enforced soak PASS on OpenCode 2.2.7 and 2.3.0.
- Full macOS/Herdr checklist PASS, including pane-bounded mouse selection.
- Public-registry install smoke PASS on OpenCode 2.2.7 and 2.3.0; this release
  is published through npm trusted publishing (OIDC) with provenance and a
  CycloneDX SBOM.
- The GitHub release is a normal release, not a prerelease.

### Known limitations

- Windows/WSL are out of scope.
- Git-spec installs fail upstream in OpenCode 2.2.7; use npm.
- Herdr prefix control is inconclusive host evidence; automatic
  copy-on-release follows the host's Ghostty setting.
- A live package-downgrade rehearsal from stable `0.1.0` has not been recorded;
  the public prereleases remain installable.
- This is a 0.x release: minor versions may still change APIs.

## [0.1.0-rc.3] - 2026-11-17

Trusted-publishing validation release. The runtime is identical to
`0.1.0-rc.2`; only the publish path and release metadata change.

### Changed

- npm publishing uses GitHub Actions OIDC trusted publishing. The long-lived
  `NPM_TOKEN` secret is no longer used by the release workflow.
- The GitHub release marks prerelease versions as prereleases automatically.

### Verified

- `npm run verify` and `docs:check` on the release commit.
- The tag workflow publishes through OIDC with npm provenance and the
  CycloneDX SBOM, then creates the GitHub prerelease.
- `next` moves to `0.1.0-rc.3`; npm `latest` remains `0.1.0-rc.2` until a
  stable release moves it.

## [0.1.0-rc.2] - 2026-11-16

First public prerelease: one MIT-licensed OpenCode plugin package containing
the server and TUI parts. The candidate identity was set on 2026-11-16 and
re-verified on macOS on 2026-11-17 after the #281–#284 fixes. Published to npm
and GitHub as a prerelease on 2026-11-17. npm requires a `latest` tag and
rejects deleting it, so `latest` and `next` both point at `0.1.0-rc.2` while it
is the only published version.

### Added

- MIT license and the `@heyimteee/ensemble` npm identity: scoped name, public
  publish configuration, repository/homepage/bugs metadata, and a runtime-only
  `dist` allowlist. (#269)
- A built package: the server, TUI, and RPC entries are compiled JavaScript,
  the TUI uses the Solid OpenTUI transform, and the TUI runtime dependencies
  resolve from the installed plugin cache. (#279, #280)
- A clean-install proof through `opencode plugin add` into isolated OpenCode
  2.2.7 hosts: six native server tools, the installed TUI route, and the
  `/ensemble` command. (#279; #270 records the superseded `0.1.0-rc.1` TUI
  failure)
- A security baseline: threat model, permission-model review, accepted risks,
  `SECURITY.md` supported-version and private-reporting policy, Dependabot
  updates, and containment for a handoff symlink escape. (#271)
- Data classes and retention, a scoped JSON export, workspace delete, and the
  AGENTS v7 roster title/role disclosure guidance. (#272)
- Versioned backup/restore, additive upgrade notes, and package/state rollback
  with a rehearsed failed-restore path. (#273)
- Support intake through GitHub Issues, an incident runbook, a support matrix,
  and issue/PR templates with redaction rules. (#274)
- A tag-driven release workflow: token-free dry run, changelog-based notes,
  npm provenance, CycloneDX SBOM, and a release sign-off checklist. (#275)
- A repeatable fake soak harness, a redacted local support bundle, and an
  explicit no-telemetry/local-diagnostics policy. (#276)
- macOS/Herdr verification of the installed package through SSH: install, TUI
  route, fake E2E, and the full manual checklist including 1.7 pane-bounded
  Shift+drag with explicit copy. Automatic copy-on-release is not claimed.
  (#277)
- OpenCode 2.3.0 support: the supported range is now
  `2.2.6 || 2.2.7 || 2.3.0`, the compatibility matrix and required context
  include 2.3.0, and the Linux checks pass (host probe 14/14, size matrix,
  fake E2E 416 s, loopback install). macOS/Herdr remains verified on 2.2.7
  only. (#286)

### Changed

- The published package ships compiled `dist/` JavaScript instead of raw
  TypeScript; `prepack` builds and typechecks the runtime closure. The tarball
  contains only `package.json`, `README.md`, `LICENSE`, and `dist/`.
- macOS/Herdr is verified for the installed path, including the full manual
  checklist. Mouse selection 1.7 requires Shift+drag and an explicit copy.

### Fixed

- An init interrupted by a service restart now restores `AGENTS.md` to its
  exact prior bytes and removes `.ensemble/init.json`; a workspace with no
  prior file is returned to no file. (#281)
- `NO_COLOR` now suppresses Work-card, border, statusline, and Braille color
  decoration while keeping state text and glyphs. (#282)
- `NO_COLOR` now also suppresses transcript agent-author and Markdown colors.
  (#284)
- The Work feed is reconstructed from durable state after a service restart,
  with one group header and one card per task and no manual reload. (#283)
- The newest settled native-session state is retained when the cap is reached;
  an active turn, inbox, row, watchdog, or deferred child is never evicted.
  (#276)
- CI live jobs and the compatibility matrix build `dist` after `npm ci`, and a
  contract test rejects a live workflow that omits the build. This fixed the
  release-blocking post-#279 CI failure. (#285)
- The live harness no longer reports a false lost-key failure after Backspace:
  it waits for `:settings` to disappear before retyping and opens the Ensemble
  page only after the statusline is rendered. No product runtime change.
  (#287)

### Verified

- `npm run verify` (2,121 tests) and `npm run docs:check` on the release
  candidate.
- Final-tip install at `a0c39c0` in an isolated OpenCode 2.2.7 / Node 26.12.1
  host: PASS; 507,907 bytes; six native server tools, installed TUI route, and
  `/ensemble` loaded. The earlier `b194b95` install passed at 124 runtime
  files and 507,824 bytes.
- Deterministic fake E2E at `a0c39c0`: OpenCode 2.2.7 and 2.3.0 PASS with
  `fake` 416 s each. The 2.3.0 host probe passed 14/14, the size matrix passed,
  and the loopback install passed.
- Required CI at `a7f1eb3` is green on the first attempt with no job rerun:
  Verify (`verify`, `live-fake`, `live-native`, `live-multilocation`,
  `latency-smoke`), Compatibility (OpenCode 2.2.6, 2.2.7, and 2.3.0), Docs,
  and Node Matrix. The earlier `a0c39c0` Compatibility failure and `4ccc410`
  reruns are superseded.
- Public-registry install smoke PASS on OpenCode 2.2.7 and 2.3.0 with Node
  26.12.1: `opencode plugin add @heyimteee/ensemble@0.1.0-rc.2` installed from
  npm, `plugin list` reported `ensemble.v2 0.1.0-rc.2`, the plugin record was
  active with server/TUI/RPC loaded from the public package cache, one host
  turn reported `ensembleToolCount 6`, and `/ensemble` rendered without a
  plugin failure. Each host used isolated HOME/XDG/project/cache roots.
- GitHub release `v0.1.0-rc.2` exists and is marked prerelease, with the
  tarball, CycloneDX SBOM, changelog, and release notes attached.
- npm publishes `0.1.0-rc.2` under both `latest` and `next`. The workflow used
  `--tag next`, but npm requires `latest` and rejects its removal with E400;
  because this is the only published version, `latest` necessarily points at
  the RC.
- The `b194b95` install and 2.2.x fake evidence still applies to the 2.2.x
  runtime; #286 adds the 2.3.0 host range and is verified separately at
  `a0c39c0`.
- An enforced 4-hour soak at `b194b95` passed on both supported hosts:
  OpenCode 2.2.7 had 240 samples over 14,439 s and 5,234 messages, 0 failures,
  baseline/tail/peak RSS 672.8/1,010.09/1,153.89 MiB, growth 92.59 MiB/h
  (gate 256) and 18.71 MiB/1k messages (gate 64), queue/native settled, no
  findings; OpenCode 2.3.0 had 240 samples, 5,240 messages, 0 failures,
  688.91/1,034.59/1,229.56 MiB, 94.89 MiB/h and 19.14 MiB/1k, settled, no
  findings.
- The deterministic fake and native E2E matrices on OpenCode 2.2.6 and 2.2.7.
- The Node 22.23.4, 24.22.1, and 26.12.1 unit/typecheck matrix.
- The installed `0.1.0-rc.2` package on Linux (loopback registry) and macOS
  (Herdr/Ghostty), including the six server tools, the TUI route, and the full
  macOS checklist. 1.7 passed with a pane-bounded Shift+drag over the composer
  marker and an explicit `copy_to_clipboard`; the statusline stayed
  `INSERT │ COMPOSER │ Group chat`, and mode/focus were unchanged. Automatic
  copy-on-release is not claimed because Ghostty `copy-on-select` is off.

### Known limitations

- **The prerelease owns npm `latest`.** `0.1.0-rc.2` is the only published
  version, so both `latest` and `next` point at it even though the workflow
  used `--tag next`. npm requires `latest` and rejects deleting it (E400).
  Pin the exact version; a stable release will move `latest`. The launch
  announcement remains a separate decision.
- **Windows is out of scope.** Native Windows and WSL are untested.
- **Automatic copy-on-release is not claimed on macOS.** Checklist item 1.7
  passed with a pane-bounded Shift+drag and explicit copy. Ghostty
  `copy-on-select` is off, so a drag alone does not copy; this is a host
  preference. Cmd+C/Cmd+V passed.
- **Herdr prefix control is inconclusive.** The host test did not produce a tab
  or pane; no Ensemble key was observed to be intercepted, but the host-level
  claim is not proven.
- **Git-spec installs fail upstream in OpenCode 2.2.7.** `github:` and
  `git+https://` specs fail during git dependency preparation; use the npm
  package or the loopback registry.
- **No telemetry.** Ensemble does not upload logs or usage data; diagnostics
  are local and must be redacted before sharing.
- **The 4-hour soak passed on both supported Linux hosts.** The enforced gate
  passed on OpenCode 2.2.7 and 2.3.0 at `b194b95`; the 2.3.0 run predates the
  formal host-range merge but the workload and 2.3.0 behavior are unchanged.
- **macOS/Herdr is verified on OpenCode 2.2.7 only.** The 2.3.0 support claim
  is Linux-verified; macOS 2.3.0 is not claimed.
- **The macOS size-matrix load probe is Linux-only.** The size matrix passes
  with the load probe skipped; Braille glyphs depend on terminal font fallback
  on the tested Mac.

## [0.1.0-rc.1] - 2026-11-16

Unpublished clean-install candidate. It proved the server plugin install and
the six native tools; the TUI source entry failed to load, which led to the
built package in `0.1.0-rc.2`. Keep this entry for traceability; no public
artifact was published for it.
