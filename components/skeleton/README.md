---
name: Skeleton
category: Feedback
status: stable
summary: Placeholder text lines, circles and blocks that hold a layout's shape while content loads; they pulse in place under reduced motion.
---

# Skeleton

Use skeletons when you know the **shape** of what's coming (a card, a list, a profile) and it takes longer than ~300ms. They prevent layout shift and feel calmer than a spinner. For an unknown or short wait, use a [spinner](../progress/README.md).

## The root, and what grows from it

A skeleton is for holding a place. It shows where things will land, so nothing jumps when they do.

What if it said what you can already do? The photograph is half there, and its window already opens. What if each empty place looked a little like what is coming, and never pretended to be it?

[One photograph, 128 waits](../../examples/root-follow.html) shows how far this root can go.

## Examples

### Loading card

```html
<div class="mp-card" aria-busy="true" aria-describedby="skeleton-status">
  <span class="mp-visually-hidden" id="skeleton-status" role="status">Loading collection…</span>
  <div class="mp-skeleton" data-variant="block" aria-hidden="true"></div>
  <div aria-hidden="true">
    <div class="mp-skeleton" data-variant="text" style="--mp-skeleton-width: 40%"></div>
    <div class="mp-skeleton" data-variant="text"></div>
    <div class="mp-skeleton" data-variant="text"></div>
  </div>
  <div class="mp-cluster" aria-hidden="true">
    <div class="mp-skeleton" data-variant="circle"></div>
    <div class="mp-skeleton" data-variant="text" style="--mp-skeleton-width: 8rem"></div>
  </div>
</div>
```

## Accessibility

- Skeleton shapes are `aria-hidden="true"`; the loading region has `aria-busy="true"` and a visually hidden `role="status"` message.
- Remove `aria-busy` (and the skeletons) in the same update that inserts the content.
- Skeletons slowly fade in place as content loads. Under `prefers-reduced-motion` the opacity changes less over the same cycle.

## API

<!-- GENERATED:API -->
_Generated from `skeleton.css` by `npm run build:components` — do not edit this section by hand._

**Classes**

| Class | Kind |
|---|---|
| `.mp-skeleton` | root |

**Attributes**

| Attribute | Values |
|---|---|
| `data-variant` | `text` · `circle` · `block` |

**Component tokens** (override on an instance to restyle it)

| Property | Default |
|---|---|
| `--mp-skeleton-width` | `100%` |
| `--mp-skeleton-height` | `1rem` |

**Design tokens consumed** — `--color-bg-active` `--duration-loop` `--ease-in-out` `--radius-full` `--radius-lg` `--radius-sm` `--space-10` `--space-32`
<!-- /GENERATED:API -->
