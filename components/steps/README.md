---
name: Steps
category: Navigation
status: stable
summary: Progress through an ordered sequence — a route, onboarding, a multi-page form — vertical or horizontal, with complete, current and upcoming steps.
---

# Steps

A sequence made visible. Completed steps turn teal with a check, the current step gets a terracotta ring (where the person is — the human register), upcoming steps stay neutral. Vertical by default, which fits step lists with descriptions; `data-orientation="horizontal"` for short checkout-style flows.

## The root, and what grows from it

Steps are for knowing where you are in something with an order. What is behind stays visible, and what is ahead has a name.

What if the path changed with your answers? Each new sheet comes up in an order of its own: once the cat first, once the street. What if you could stop at any step and keep what you had made?

[One photograph, 128 waits](../../examples/root-follow.html) shows how far this root can go.

## Examples

### Drawing a walk

```html
<ol class="mp-steps" aria-label="Drawing a walk">
  <li class="mp-steps__item" data-status="complete">
    <p class="mp-steps__label">Draw it from memory<span class="mp-visually-hidden"> (completed)</span></p>
    <p class="mp-steps__description">Start from a route you could walk with your eyes closed.</p>
  </li>
  <li class="mp-steps__item" aria-current="step">
    <p class="mp-steps__label">Translate it to a grid</p>
    <p class="mp-steps__description">Keep the turns. Decide which details the map can hold.</p>
  </li>
  <li class="mp-steps__item">
    <p class="mp-steps__label">Compare the two</p>
    <p class="mp-steps__description">Notice what only the drawing remembers.</p>
  </li>
</ol>
```

### Horizontal

```html
<ol class="mp-steps" data-orientation="horizontal" aria-label="Print order">
  <li class="mp-steps__item" data-status="complete"><p class="mp-steps__label">Format<span class="mp-visually-hidden"> (completed)</span></p></li>
  <li class="mp-steps__item" data-status="complete"><p class="mp-steps__label">Paper<span class="mp-visually-hidden"> (completed)</span></p></li>
  <li class="mp-steps__item" aria-current="step"><p class="mp-steps__label">Payment</p></li>
  <li class="mp-steps__item"><p class="mp-steps__label">Done</p></li>
</ol>
```

## Accessibility

- An `<ol>` with an `aria-label` announces "list, 3 items" and each position.
- `aria-current="step"` marks — and styles — the current step.
- Completion isn't an ARIA state, so completed steps carry visually hidden text, "(completed)", in addition to `data-status="complete"`.
- Steps are a progress indicator, not navigation; if steps are clickable, put a link inside `.mp-steps__label`.

## API

<!-- GENERATED:API -->
_Generated from `steps.css` by `npm run build:components` — do not edit this section by hand._

**Classes**

| Class | Kind |
|---|---|
| `.mp-steps` | root |
| `.mp-steps__item` | part of `.mp-steps` |
| `.mp-steps__label` | part of `.mp-steps` |
| `.mp-steps__description` | part of `.mp-steps` |

**Attributes**

| Attribute | Values |
|---|---|
| `data-status` | `complete` |
| `data-orientation` | `horizontal` |

**States styled** — `[aria-current="step"]`

**Component tokens** (override on an instance to restyle it)

| Property | Default |
|---|---|
| `--mp-steps-marker` | `2rem` |
| `--mp-steps-ring` | `var(--color-border-input)` |
| `--mp-steps-line` | `var(--color-border-default)` |

**Design tokens consumed** — `--border-width-medium` `--border-width-thin` `--color-action-primary` `--color-action-secondary` `--color-bg-primary` `--color-border-default` `--color-border-input` `--color-human-bg` `--color-human-text` `--color-text-on-accent` `--color-text-primary` `--color-text-secondary` `--font-sans` `--leading-small` `--radius-full` `--space-1` `--space-2` `--space-4` `--space-6` `--text-small` `--weight-medium` `--weight-semibold`
<!-- /GENERATED:API -->
