---
name: Figure
category: Content
status: beta
summary: A drawing with its caption, and room for one question that changes the drawing and the sentence under it. Works without JavaScript.
exempt: data-view
---

# Figure

Sometimes one drawing holds two readings. The same arc is a sun over waves and an umbrella in the rain. `.mp-figure` keeps the question, the drawing and a sentence about it in one frame, so a reader can choose, look and compare.

The figure knows nothing about what you draw. It gives the parts a place and connects each choice to what it shows. With no choice at all, it is a frame with a caption.

## When to use

- One drawing, two to five readings, and the comparison is the point.
- A still drawing or photograph that needs a caption outside an article.

## When not to use

- Panels with separate content → [Tabs](../tabs/README.md).
- Quantities → [Chart](../chart/README.md).
- An image inside a long article → a plain `<figure>` in [Prose](../prose/README.md).
- Two questions at once, such as a title and a format → compose it on the page.

## How a choice reaches the drawing

Put radio [pills](../choice/README.md#pills-tabs-or-tags) in the figure. The first one shows everything marked `data-view="1"`, the second `data-view="2"`, up to five. Whatever has no `data-view` stays in place through every choice, which is how a reader sees what didn’t change.

## The root, and what grows from it

A figure is for looking and reading at once. The drawing shows, the caption says, and one question can change them both.

What if the drawing came out of the sentence? Touch *window* and a window is drawn, line by line. What if the caption belonged to whoever is looking?

[One paragraph, 128 readings](../../examples/root-read.html) shows how far this root can go.

## Examples

### One arc, three readings

```html
<figure class="mp-figure">
  <fieldset class="mp-fieldset">
    <legend class="mp-fieldset__legend">What comes with the arc</legend>
    <div class="mp-choice-group">
      <label class="mp-choice"><input class="mp-radio" type="radio" name="figure-arc"> Nothing</label>
      <label class="mp-choice"><input class="mp-radio" type="radio" name="figure-arc" checked> Waves</label>
      <label class="mp-choice"><input class="mp-radio" type="radio" name="figure-arc"> Rain</label>
    </div>
  </fieldset>
  <div class="mp-figure__art">
    <svg viewBox="0 0 320 170" fill="none" stroke-width="5" stroke-linecap="round" aria-hidden="true">
      <g data-view="2">
        <path fill="var(--color-human-text)" d="M110 100a50 50 0 0 1 100 0Z"/>
        <path stroke="var(--color-digital-text)" d="M78 108q14-11 28 0t28 0 28 0 28 0 28 0 28 0M78 124q14-11 28 0t28 0 28 0 28 0 28 0 28 0M78 140q14-11 28 0t28 0 28 0 28 0 28 0 28 0"/>
      </g>
      <g data-view="3">
        <path stroke="var(--color-text-primary)" d="M160 52v84a13 13 0 0 1-26 0"/>
        <path stroke="var(--color-digital-text)" d="M58 22l-8 19M98 14l-8 19M226 14l-8 19M268 24l-8 19M70 78l-8 19M256 82l-8 19M88 126l-8 19M244 130l-8 19"/>
      </g>
      <path stroke="var(--color-human-text)" d="M110 100a50 50 0 0 1 100 0"/>
    </svg>
  </div>
  <div class="mp-figure__reading" aria-live="polite">
    <p data-view="1">An arc on its own is still open.</p>
    <p data-view="2">With waves below, the arc is a sun going down.</p>
    <p data-view="3">With rain around it, the same arc is an umbrella.</p>
  </div>
  <figcaption class="mp-figure__caption">The arc never changes. Only its company does.</figcaption>
</figure>
```

### Words beside the drawing

```html
<figure class="mp-figure" data-layout="side">
  <fieldset class="mp-fieldset">
    <legend class="mp-fieldset__legend">Turn right after each line</legend>
    <div class="mp-choice-group">
      <label class="mp-choice"><input class="mp-radio" type="radio" name="figure-turn" checked> 72°</label>
      <label class="mp-choice"><input class="mp-radio" type="radio" name="figure-turn"> 144°</label>
    </div>
  </fieldset>
  <div class="mp-figure__art">
    <svg viewBox="0 0 320 190" fill="none" stroke="var(--color-text-primary)" stroke-width="4" stroke-linejoin="round" aria-hidden="true">
      <path data-view="1" d="M116 24L204 24L231.2 107.7L160 159.4L88.8 107.7Z"/>
      <path data-view="2" d="M90 84L230 84L116.7 166.3L160 33.1L203.3 166.3Z"/>
      <circle data-view="1" cx="116" cy="24" r="7" fill="var(--color-human-text)" stroke="none"/>
      <circle data-view="2" cx="90" cy="84" r="7" fill="var(--color-human-text)" stroke="none"/>
    </svg>
  </div>
  <div class="mp-figure__reading" aria-live="polite">
    <p data-view="1">A pentagon</p>
    <p data-view="2">A five-pointed star</p>
  </div>
  <figcaption class="mp-figure__caption">Five straight lines, all the same length. The turn between them is the only thing that changes.</figcaption>
</figure>
```

### A caption and nothing to choose

```html
<figure class="mp-figure">
  <div class="mp-figure__art">
    <svg viewBox="0 0 320 110" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="A loose line turns into a line with square corners halfway across.">
      <path stroke="var(--color-human-text)" d="M16 74c22-44 44-50 54-22s-22 40-24 10S96 22 160 56"/>
      <path stroke="var(--color-digital-text)" d="M160 56h44V26h52v58h48"/>
      <circle cx="160" cy="56" r="6" fill="var(--color-bg-primary)" stroke="var(--color-text-primary)"/>
    </svg>
  </div>
  <figcaption class="mp-figure__caption">The path a hand remembers, and the same path on a map.</figcaption>
</figure>
```

## Accessibility

- The question is a native radio group in a `<fieldset>`, so it works with the keyboard and without JavaScript.
- Write the reading as a full account of what the drawing now shows. Then the drawing can be `aria-hidden`, and nobody hears it twice. A still figure with no reading needs `role="img"` and a label.
- `aria-live="polite"` on the reading lets a screen reader say the new sentence after the choice. Nobody has checked with a real one yet whether it is said once and at the right time.
- Hidden views keep their space, so choosing never moves what comes after the figure.
- Without `:has()` support, every view shows at once. Keep the readings short enough to survive that, or serve one view.

## Do / Don’t

- **Do** leave something in the drawing that never changes.
- **Do** let your drawing move on its own terms, and remove the movement under `prefers-reduced-motion`.
- **Don’t** use the choice to hide something everyone needs. All of it should be worth finding, and none of it required.

## API

<!-- GENERATED:API -->
_Generated from `figure.css` by `npm run build:components` — do not edit this section by hand._

**Classes**

| Class | Kind |
|---|---|
| `.mp-figure` | root |
| `.mp-figure__art` | part of `.mp-figure` |
| `.mp-figure__reading` | part of `.mp-figure` |
| `.mp-figure__caption` | part of `.mp-figure` |

**Attributes**

| Attribute | Values |
|---|---|
| `data-view` | `1` · `2` · `3` · `4` · `5` |
| `data-layout` | `side` |

**States styled** — `:checked`

**Component tokens** (override on an instance to restyle it)

| Property | Default |
|---|---|
| `--mp-figure-bg` | `var(--color-bg-primary)` |
| `--mp-figure-border` | `var(--color-border-default)` |
| `--mp-figure-padding` | `var(--space-5)` |
| `--mp-figure-art-height` | `22rem` |

**Design tokens consumed** — `--border-width-thin` `--color-bg-primary` `--color-border-default` `--color-text-primary` `--color-text-secondary` `--font-sans` `--font-serif` `--leading-heading` `--leading-small` `--radius-lg` `--space-10` `--space-4` `--space-5` `--space-8` `--text-h3` `--text-small`
<!-- /GENERATED:API -->
