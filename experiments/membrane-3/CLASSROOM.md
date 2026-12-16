# Keep the first answer in sight

Open [Reading](reading.html) and [Register](register.html) directly from the checkout. Both work offline. To preview over HTTP with the repository fonts, run `python -m http.server 4187 --bind 127.0.0.1` from the repo root, then open [/experiments/membrane-3/reading.html](http://127.0.0.1:4187/experiments/membrane-3/reading.html). Serving just this folder uses system fonts.

## Curiosity → Connection → Possibility

Would you choose A? Trace B, then choose **By difficulty**. The original answer still holds for the two whole classes. A has 78 passes and B has 51. Look across to the advanced tasks. B had 80 of them to A’s 20, and the pass rates were 40% and 30% respectively. B also leads on introductory tasks, 95% to 90%. Who assigned the tasks remains unknown.

Open the register from the reading. Copy a scoped comparison or clear the filter. The next time someone offers a single success rate, ask which tasks contributed most to it.

## What changed the design

[The original studies at 33a6984](evidence/trilogy.png) · The frames use the built-in illustration and fictional data.

- **Time** · At 1/8 s the spray smooths into a trace. The shutter stays under the hand while the field note changes. A pin brings the earlier settings back.
- **Thought** · Two groups of dots become four, exposing a reversal. The original rates disappear just when they would be most useful. I had to go back to compare them.
- **Presence** · The sailboat becomes a second subject when the wide scene gives way to two crops. Both readings survive on the print. Zoom also stopped the glints while the button still offered “Pause motion”. That mismatch remains in the original.

**Keep the comparison.** Leave enough of the first view for someone to challenge it. In the [reading sequence](evidence/reading.png), two groups of 20 cross. The two groups of 80 stay put. In the [phone views](evidence/phone.png), the register keeps the overall rows and the same column positions. With the illustration and header hidden, the counts still explain the reversal in both studies.

**Revise the drawing.** Two hundred fine strokes produced interference patterns. Each stroke now represents five students, possible because all four assignment totals divide by five. The curves carry task counts. Pass rates have explicit numerators and denominators. The first phone render let the lower curve touch the caption and squeezed the table caption into one column. Both have room now.

**Retire motion during lookup.** In the [register trial](evidence/register.png), the advanced rows, summary and copy action travelled about 93 CSS pixels in 580 ms after filtering at 1440 px. Halfway through, the reader still had a moving target. The retained filter resolves immediately and clearing returns focus to All levels. I would keep the crossing in the reading because it shows exactly which comparisons change. Its effect on learning remains untested.

## Recheck

With repository dependencies installed, run from the repo root.

```sh
npx playwright install chromium --only-shell
node experiments/membrane-3/check-classroom.mjs
```

Supply a directory as the last argument to save full-page frames. The sheets above assemble selected captures and browser trials for visual review.

The check uses Chromium at 360, 768 and 1440 CSS pixels with default and reduced motion. It covers touch emulation, keyboard activation, counts, focus, exact settled versus still geometry and text, filtering, reload, copy and fallback, overflow and axe. It also opens local files, interrupts a crossing, changes the system preference and simulates hiding and restoring the document. Clipboard writes use a test double. No participant sessions, physical device or screen-reader checks, Firefox or WebKit results are implied.

**Next question for Isaac** · After the picture is gone, can someone explain why A leads overall using the task counts alone? Try the still version first.
