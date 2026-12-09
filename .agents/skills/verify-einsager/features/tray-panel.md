# Tray panel and settings

The tray panel lists past transcripts, mirrors the current session, and holds
Settings. A changed setting is written to `settings.json` in the profile.

## Sub-features

- `panel-empty` shows the empty history text.
- `panel-session` shows a failed recording with Retry and Discard.
- `panel-clipboard-mode` stores the choice under **Clipboard after dictation**.
- `panel-history-switch` stores **Keep transcript history**.
- `panel-codex-folder` resets and changes the Codex login folder.
- `panel-microphone` stores the microphone choice and marks a missing one.
- `panel-show-pill` hides the idle pill and shows it for a session.

## How to get to it (user POV)

- Click the tray icon. On Linux, choose **History and settings…** in the tray
  menu.
- Right-click the pill and choose **History and settings…**.
- In the panel, click the sliders button to open Settings.

## Driving it with smoke.mjs

Preconditions:

- The pill is idle.
- The profile selects the Codex login service. The Codex folder row exists
  only for that service.

- **Empty history.** Run `panelText()`. The text contains `What you say appears here.`
- **Failed recording.** Finish a recording, then run `inPanel('document.querySelectorAll(".pending .action").length')`. The result is `2`: Retry and Discard.
- **Open Settings.** Run `clickInPanel('[aria-label="Settings"]')`. `panelText()` contains `Clipboard after dictation`.
- **Clipboard mode.** Click the choice whose text starts with `Always`. `savedSettings()` contains `clipboard: 'always'`.
- **History switch.** Run `clickInPanel('[role="switch"]')`. `savedSettings()` contains `keepHistory: false`, and the history view shows `History is off.`
- **Reset the Codex folder.** Click the button with the text `Reset to default`. `savedSettings().codexHome` is `.codex` in the home folder, the `.path` element shows `~/.codex`, and the button turns off.
- **Change the Codex folder.** Run `clickInPanel('[aria-label^="Change the Codex login folder"]')`. The harness answers the folder dialog with the empty test folder, and `savedSettings().codexHome` is that folder.
- **Microphone.** Set the `select` in the row whose text starts with `Microphone`, and dispatch a `change` event. `savedSettings().microphone` is the chosen device ID, and the next recording uses that device.
- **Missing microphone.** Run `inPanel("window.einsagerPanel.update({ microphone: 'unplugged' })")`. The selected option reads `Not connected, uses default`, and the next recording uses the device `default`.
- **Show pill when idle.** Run `inPanel('document.querySelector(\'[aria-labelledby="show-pill"]\').click()')`. The pill window hides. `sendAction('toggle')` shows it, and Cancel hides it again.
- **Leave Settings.** Run `clickInPanel('.back')`.

## Gotchas

- Playwright does not list the hidden panel page of the packaged app. Use the
  panel helpers in both runs, not a Playwright page for the panel.
- The reset points the app at the real `.codex` folder of the user who runs
  the test. Do not record between the reset step and the step that selects the
  empty test folder again, or the helper can upload with a real login.
- The app can replace `settings.json` while a poll reads it. `savedSettings()`
  treats a missing or locked file as not saved yet, so poll and do not read
  once.
- The harness replaces `dialog.showOpenDialog` for one call. A native folder
  dialog cannot be driven.
- The tray icon itself is not clicked. The harness shows the panel window from
  the main process.
