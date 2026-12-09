# einsager verification map

This directory is the maintained source for verifying what a user sees in
einsager. Read this index before you drive the app. Then use the file for the
feature that you changed.

## Baseline preconditions

- `node .agents/skills/verify-einsager/doctor.mjs` exits with 0.
- The harness starts the app. Never drive an einsager instance that the
  harness did not start.
- The profile is new for each run. It selects the Codex login service with
  the warning already acknowledged, and `CODEX_HOME` points at an empty
  folder.
- Chromium supplies a fake microphone that beeps, and grants microphone
  access without a prompt.

## Driving conventions

- `page` is the pill window. `application` is the Electron app. Both come
  from `apps/desktop/tests/smoke.mjs`.
- Find pill controls by ARIA role and accessible name.
- Drive the tray panel with `inPanel(script)`, `clickInPanel(selector)`, and
  `panelText()`. Those helpers run in the panel page through the main process.
- Send a tray or shortcut action with `sendAction(name)`. The names are
  `toggle`, `cancel`, `copy`, `hold-pressed`, and `hold-released`. A tray menu
  item and a global shortcut send the same message to the pill.
- Run the whole harness. It has no option to run one feature.

## Proof and skip reporting

- Capture the action and the state that follows, not only the final screen.
- For a visible change, attach the screenshot from `.agents/artifacts/` and
  open it first.
- For a stored value, read `settings.json` in the run's profile with the
  `savedSettings()` helper.
- Report an entry point that the harness cannot reach, with the reason. Do not
  report that entry point as verified through another path.

## Feature entry contract

Each feature file has an H1 title and one paragraph about what the user sees.
Four H2 sections follow in this order: `Sub-features`,
`How to get to it (user POV)`, `Driving it with smoke.mjs`, and `Gotchas`.
Name user paths, stable handles, commands, and observable proof only.

## Features

- [Dictation session](./dictation.md) covers start, finish, cancel, a failed
  upload, Retry, and hold-to-talk.
- [Tray panel and settings](./tray-panel.md) covers history states, stored
  settings, the Codex login folder, and the microphone choice.
- [Pill docking](./docking.md) covers the four screen edges, the collapsed
  handle, hover labels, and the Wayland policy.
- [Linux paste](./linux-paste.md) covers the paste into the window where a
  dictation started, on X11.
