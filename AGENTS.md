# Agent guide

einsager is a desktop dictation app. The macOS host is Swift and AppKit. The
Windows and Linux host is Electron. Both hosts call one Rust transcription
helper. Read [Architecture](docs/architecture.md) for the source map and the
module boundaries before you change code.

## Set up

Use Node.js 22.18 or later, pnpm, and stable Rust with `rustfmt` and `clippy`.
Run every command from the repository root.

```sh
pnpm install --frozen-lockfile
```

## Checks

`.github/workflows/check.yml` runs these commands in this order. A draft pull
request runs the first four only. A pull request that is ready for review runs
all of them on Linux, macOS, and Windows.

| Command | What it checks | Needs |
|---|---|---|
| `pnpm check` | TypeScript types and the unit tests | Dependencies |
| `cargo fmt --check` | Rust formatting | Nothing |
| `cargo test --locked -j 1` | Transcription helper tests | Nothing |
| `cargo clippy --locked -j 1 --all-targets -- -D warnings` | Rust lints | Nothing |
| `pnpm build` | Release helper and `apps/desktop/dist/` | Dependencies |
| `pnpm package` | Runnable app in `release/einsager-<os>-<cpu>/` | `pnpm build` |
| `pnpm test:desktop` | Smoke test of the Electron app from source | `pnpm build`, a display |
| `pnpm test:packaged` | The same smoke test against the packaged app | `pnpm package`, a display |
| `pnpm test:linux` | X11 paste and the Wayland policy, on Linux only | `pnpm build`, `xdotool`, a display |

The repository has no JavaScript linter. `tsc --noEmit` in `pnpm check` and
`cargo clippy` are the static checks.

On Linux without a desktop session, run the three display tests under one X
server, as CI does:

```sh
xvfb-run -a sh -c 'pnpm test:desktop && pnpm test:packaged && pnpm test:linux'
```

The macOS job also runs the Swift shortcut tests and verifies the app
signature. Those steps need a Mac. See the last steps of the `desktop` job in
`check.yml`.

## Prove a change in the running app

Use the [`verify-einsager` skill](.agents/skills/verify-einsager/SKILL.md). It
checks that the build matches the source, runs the smoke test, and names the
evidence to attach.

## Rules for test runs

- T3 agent shells set `ELECTRON_RUN_AS_NODE=1`. Prefix `pnpm test:desktop`,
  `pnpm test:packaged` and Electron launches with `env -u ELECTRON_RUN_AS_NODE`.
- The smoke tests use Chromium's fake microphone and an empty Codex folder.
  Do not point a test at a real login, a real API key, or your own profile.
- The tests write screenshots to `.agents/artifacts/`. Git ignores that
  directory. Put reports and other evidence there too.
- The unit tests that start a helper process have 5-second timeouts. On a
  machine that is short of memory or CPU they time out. Run `pnpm check` again
  when the machine is idle before you treat such a timeout as a regression.
