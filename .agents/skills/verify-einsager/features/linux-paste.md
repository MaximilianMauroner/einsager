# Linux paste

On Linux X11 with `xdotool`, einsager pastes the transcript into the window
that had focus when the recording began. If focus moved, the transcript stays
on the clipboard and no keys are sent.

## Sub-features

- `paste-target` pastes into the window captured at the start.
- `paste-unicode` keeps non-ASCII text and line breaks.
- `paste-no-enter` never sends Enter.
- `paste-focus-moved` copies without a paste when another window has focus.
- `paste-cancelled` delivers nothing after a cancel.
- `quit-before-ready` exits when the app quits before startup completes.

## How to get to it (user POV)

- Put the cursor in a text field, dictate, and finish.

## Driving it with linux-desktop.mjs

Preconditions:

- The system is Linux, `xdotool` is installed, and an X server is available.

- **Run.** Run `xvfb-run -a pnpm test:linux`. The first test prints `Desktop startup: quitting before readiness terminates the production app.`
- **Paste.** The test opens a separate editor window, focuses its textbox named `Test editor`, and delivers `Grüße from Linux\nSecond line`. The textbox has that value and the editor counted no Enter key.
- **Focus moved.** The test focuses a second window before delivery. The result is `copied`, the clipboard holds the text, and the second window's field is empty.
- **Cancelled.** The test cancels before delivery. The result is `cancelled` and the textbox keeps its earlier value.
- **Proof.** The test prints one line that starts with `Linux X11:` and ends with `No microphone, login, or network request used.` Then the Wayland policy run of `smoke.mjs` follows.

## Gotchas

- This test calls the delivery and Linux desktop modules directly against a
  test editor. It does not record or transcribe. The pill is covered by
  `smoke.mjs`.
- Under Wayland, einsager cannot paste for the user. No automated test covers
  a real compositor.
- The test writes no screenshot. The printed line is the evidence.
