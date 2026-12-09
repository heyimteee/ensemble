---
title: Ensemble 0.1.2 release notes
description: OpenTUI 0.9.17 dependency patch; no vulnerable glob/minimatch chain in published installs.
version: 0.1.x
---

# Ensemble 0.1.2 release notes

Status: **stable**, published from tag `v0.1.2`. This is a dependency patch
that upgrades the TUI runtime to OpenTUI 0.9.17.

## Install

```sh
opencode plugin add @heyimteee/ensemble@0.1.2
```

npm dist-tags are `latest: 0.1.2` and `next: 0.1.0-rc.3`.

## Changed

- `@opentui/core` and `@opentui/solid` move from 0.7.0 to 0.9.17.
- `solid-js` moves from 1.9.12 to 1.9.20, and `babel-preset-solid` moves from
  1.9.12 to 1.9.19.
- The development `@opencode/plugin` dependency moves from 2.2.1 to 2.3.0.
- Published installs no longer resolve `babel-plugin-module-resolver`,
  `glob@9.3.5`, or `minimatch@8.0.7`. A fresh consumer install audits 0
  vulnerabilities with `npm audit --omit=dev`.

## Unchanged

- No Ensemble API, storage, permission, or supported-host behavior changed.
- Supported hosts remain OpenCode 2.2.6, 2.2.7, and 2.3.0 on Linux/tmux, with
  Node 22.23.4 or newer.
- The prerelease history remains `0.1.0-rc.2` and `0.1.0-rc.3` under `next`.

## Verification

- `npm run verify`: 2,189 tests pass on Node 22.23.4, 24.22.1, and 26.12.1.
- `npm run docs:check` and the full docs-site build pass.
- The fake E2E matrix and size matrix pass on the supported Linux host.
- macOS native-first (18/18), Vera regression (39/39), and tool-surface checks
  pass on Node 26.12.1 with OpenCode 2.3.0.
