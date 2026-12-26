---
name: verify-einsager
description: Launch the einsager Electron desktop app with an isolated profile, drive the pill and the tray panel with the Playwright smoke test, and capture screenshots as evidence. Use when you must prove that a change works in the running app on Linux or Windows, not only in unit tests.
---

# Verify einsager

`apps/desktop/tests/smoke.mjs` is the harness. It starts the real Electron app
with Playwright, clicks the pill as a user does, and writes screenshots. Each
run uses a new profile directory and an empty Codex folder, so no run touches
your own einsager profile. The desktop is not isolated: a run uses its
clipboard, cursor, and focus. `xvfb-run` gives a Linux run a virtual display.

The harness drives the Electron host. On macOS the shipped host is native
AppKit, and `pnpm test:packaged` hands over to `apps/desktop/tests/native-macos.mjs`.
This skill was proven on Linux only.

Run every command from the repository root.

## Doctor

Run this check first, and again whenever a result looks wrong:

```sh
node .agents/skills/verify-einsager/doctor.mjs
```

The check reads file times and changes nothing. Each `FAIL` line names the
command that repairs it, and the exit code is 1. A `skip` line marks an optional
test that is not ready. The most common failure is a build older than the
source: the smoke test then drives old code and passes for the wrong reason.

## Launch

The harness launches the app itself. Build first:

```sh
pnpm install --frozen-lockfile
pnpm build
```

`pnpm build` compiles the Rust helper and the app. After a change in
`apps/desktop/src/` only, `pnpm build:ui` is enough.

Then run the smoke test. On Linux without a desktop session, add the
`xvfb-run -a` prefix:

```sh
mkdir -p .agents/artifacts
xvfb-run -a pnpm test:desktop 2>&1 | tee .agents/artifacts/desktop.log
```

The app is ready when the pill button named `Start hands-free dictation`
exists. The harness waits for that button before it does anything else.

To test the packaged app, run `pnpm package` and then `pnpm test:packaged` in
the same way. To test Linux paste, run `pnpm test:linux`. That test needs
`xdotool`.

## Drive

Read the [feature map](features/README.md) and open the file for the feature
that you changed. Each file lists the user actions, the Playwright calls that
perform them, and the result that proves the behavior.

To prove a new behavior, add its steps to `smoke.mjs` next to the related
steps. Follow these rules:

- Find pill controls by role and accessible name, for example
  `page.getByRole('button', { name: 'Finish dictation' })`.
- Drive the tray panel through the `inPanel`, `clickInPanel`, and `panelText`
  helpers in `smoke.mjs`. Playwright does not list the hidden panel page of the
  packaged app.
- Wait for a state with `waitFor()` or `expect.poll()`. Do not add a fixed
  delay to wait for a state.
- Do not replace a handler in the main process to make a step pass. The
  harness replaces `transcribe`, `retry`, and `info` only where no upload can
  happen without a login.

## Evidence

A passing run prints one line that starts with `desktop:`, `packaged:`, or
`wayland-policy:` and ends with `passed. No request sent.` The run writes these
files:

| File in `.agents/artifacts/` | Shows |
|---|---|
| `desktop-idle.png` | The pill after launch |
| `desktop-recording.png` | The pill while it records |
| `desktop-<edge>-hover.png` | The pill and its label at the `left`, `right`, `top`, and `bottom` edges |
| `desktop-transcribing.png` | The pill while a held recording is transcribed |
| `desktop.log` | The harness output, when you use the `tee` command above |

`pnpm test:packaged` writes the same files with the `packaged-` prefix.
`pnpm test:linux` writes `wayland-policy-` files without the edge screenshots.

Attach the screenshot of the state that you changed and the final line of the
log. Open the screenshot before you claim the result: a passing run proves the
assertions, and only the image proves the look. If your change adds a visible
state, add a `page.screenshot()` call for that state.

The run sends no audio to OpenAI. The empty Codex folder makes each upload fail
before a request leaves the helper, and the app shows
`Cannot read the file-based Codex login.` A real transcription needs a real
credential and is outside this skill.

On failure, the harness prints the app's own output under `App output:`. Read
that output before the Playwright timeout message.

## Cleanup

The harness closes the app that it started and removes its temporary profile,
also after a failure. The screenshots and the log stay in `.agents/artifacts/`.
If you stop the harness with a signal, close only the Electron process that
your run started. Do not stop einsager by name, because a user's own copy can
be open.

## Helpers

- `doctor.mjs`: the read-only readiness check. See [Doctor](#doctor).
