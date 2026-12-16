# A sea of bells · Study 07

[Play the study](bells.html) · [Watch the performance with sound](evidence/bells.webm) · [See the instrument](evidence/bells.jpg)

Open `bells.html` from the checkout. It runs offline. Sound starts only when you choose **Sound off** to enable it or **Hear a melody** to play the editable example.

## What happens to a pause when you turn a melody around?

Touch three bells in quick succession, then wait. Each bell answers eight seconds after you touched it. **Reverse** mirrors the position of every note around the start of the loop. The silence changes places with the busy part. Each sound still has its own attack and decay. Reverse again to recover the original timing.

You can play with the number keys 1–5, tap the bells or brush across them. Pause the loop to place several pitches together. **Inside the instrument** lists the pitches and their times. **Save WAV** exports the current eight seconds, including the tails that wrap across the seam. The study uses no microphone, personal files or storage. Reloading clears the score.

## What the builder chose

[Wind](wind.html) holds a particular arrangement of stems. Here the thing worth keeping is the interval between two gestures. A listener can change the order of a phrase and still recognize the sounds they chose.

- [Drawing](medusae.js) projects a fluted dome into two transparent surfaces. The trailing arms move between them. A touch brightens the bell and sends light down its filaments. The animal is an imagined instrument.
- [Performance](bells.js) stores a voice and a position in the bar for each touch. Light, the score and sound use that same timing. With motion off, the bells stay still and the score remains editable. With sound off, the light and the WAV export still work.
- [Sound](chimes.js) builds five voices from oscillations with different overtones and stereo reflections. A timer-based prototype missed notes when the browser was busy. Each voice now repeats on the audio thread, including its silence. The exporter renders two passes and keeps the second so the previous bar's reflections are present at the beginning.

**Open question** · With sound off, can someone recognize a returning rhythm from light alone? A browser can verify synchronization. That question needs a listener.

## Check

From the repository root with dependencies and Playwright Chromium installed, run `node experiments/membrane-3/check-bells.mjs`. It checks editing and keyboard access, emulated touch, overflow and axe at 360, 768 and 1440 CSS pixels. It also checks a live repeat and pulse, stereo WAV length and boundary samples, reduced motion and simulated visibility changes. These checks cover Chromium. Physical devices and screen readers remain untested.
