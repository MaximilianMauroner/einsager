# Dictation session

The pill records the microphone, shows a waveform, and hands the recording to
transcription. A failed upload keeps the recording, and the pill offers Retry.

## Sub-features

- `dictation-start` starts a hands-free recording from the idle pill.
- `dictation-finish` stops the recording and starts transcription.
- `dictation-cancel` returns to the idle pill and stops the microphone.
- `dictation-login-error` shows the Codex login error when no login exists.
- `dictation-retry` sends the kept recording again, and turns Retry off when
  no recording remains.
- `dictation-hold` records while a key is held and transcribes on release.
- `dictation-late-result` drops a transcript that arrives after Cancel.

## How to get to it (user POV)

- Click the pill.
- Press **Ctrl+Alt+Space**.
- Choose **Start / finish dictation** in the tray menu.
- Click **Start dictation** in the tray panel.
- On macOS, hold **Fn**.

## Driving it with smoke.mjs

Preconditions:

- The pill shows the button named `Start hands-free dictation`.

- **Start from the pill.** Click the pill. Run `page.getByRole('button', { name: 'Start hands-free dictation' }).click()`. The button named `Finish dictation` appears.
- **Start from a shortcut or the tray menu.** Run `sendAction('toggle')`. The button named `Finish dictation` appears.
- **Start from the tray panel.** Run `clickInPanel('[aria-label="Start dictation"]')`. The button named `Finish dictation` appears, the panel hides, and `panelText()` contains `Listening`.
- **Finish.** Run `page.getByRole('button', { name: 'Finish dictation' }).click()`. The text `Cannot read the file-based Codex login.` appears in the pill and in `panelText()`.
- **Retry.** Run `page.getByRole('button', { name: 'Retry', exact: true }).click()`. The same login error appears again.
- **Cancel.** Run `page.getByRole('button', { name: 'Cancel dictation' }).click()`. The button named `Start hands-free dictation` returns, and the audio track's `readyState` is `ended`.
- **Hold to talk.** Run `sendAction('hold-pressed')`, wait, then run `sendAction('hold-released')`. The group named `recording` shows no buttons. After release, the image named `Transcribing` replaces the waveform.
- **Proof.** The run writes `desktop-idle.png`, `desktop-recording.png`, and `desktop-transcribing.png`.

## Gotchas

- No run reaches a real transcript. The empty Codex folder stops the helper
  before the upload. For the result states, the harness replaces the
  `transcribe` handler in the main process and completes it by hand.
- The Fn key and **Ctrl+Alt+Space** are not pressed. The harness sends the
  action that those keys produce. The macOS job covers the key logic with
  Swift tests.
- A mouse click right after Cancel lands on the hover label, not on the pill.
  Start the next recording with `press('Enter')` on the pill.
- Chromium's fake microphone needs about one second to fill a recording.
  That wait is the only fixed delay that a recording step needs.
