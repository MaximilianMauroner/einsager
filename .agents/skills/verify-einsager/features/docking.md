# Pill docking

The pill docks at an edge of the screen. When idle it collapses to a small
handle, and a hover shows the full pill with a label on the screen side.

## Sub-features

- `dock-edges` docks at the left, right, top, and bottom edges.
- `dock-collapsed` shows a 40 by 8 point handle after the pointer leaves.
- `dock-hover` grows the window for the label and keeps the pill in place.
- `dock-recording` shows the 28 point pill with controls and no label.
- `dock-wayland` resizes the pill and never moves the window under Wayland.

## How to get to it (user POV)

- Drag the pill to a screen edge.
- Choose an edge under **Dock the pill** in Settings.
- Move the pointer over the docked handle.

## Driving it with smoke.mjs

Preconditions:

- The pill is idle and the session is not the Wayland policy run.

- **Collapse.** Run `pill.dispatchEvent('mouseout', { relatedTarget: null })`. The element `.pill.handle` appears.
- **Drag to an edge.** Compute the distance to the edge in the main process, then run `page.evaluate(({ dx, dy }) => window.einsager.drag(dx, dy, true), shift)`. The element `.surface.<edge>` appears.
- **Collapsed size.** Run `expectPill('collapsed', edge)`. The pill and its surface measure 40 by 8, and the pill sits 12 points inside the work area.
- **Hover.** Run `pill.dispatchEvent('mouseover', { relatedTarget: null })`. The element with the role `status` appears, the pill is 28 points high, and the docked point moves by 1 point at most.
- **Label side.** Compare the bounding boxes. The label is below the pill at the top edge and above the pill at the other edges.
- **Recording.** Run `sendAction('toggle')`, then `expectPill('recording', edge)`. The pill is 28 points high.
- **Proof.** The run writes one `desktop-<edge>-hover.png` for each edge. On a failed comparison, the harness prints `Docking size evidence:` with the measured rectangles.

## Gotchas

- `expectPill` compares the rendered pill with the native window and allows a
  difference of 1 point, because native bounds are whole points.
- Windows can keep the window higher than the collapsed pill asks for. The
  harness records the first collapsed window size and compares later sizes
  with that value.
- The Wayland policy run uses Xvfb with Wayland variables set, not a real
  compositor. That run proves that the pill still resizes and that a drag never
  calls `setBounds`.
- The drag uses the pill's own `window.einsager.drag` bridge call. A real
  pointer drag is not tested.
