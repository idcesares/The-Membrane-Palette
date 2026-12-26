---
name: Tag
category: Content
status: stable
summary: A pill that names a topic or category by register — human (terracotta), digital (teal), passage (a terracotta-to-teal boundary) or neutral. Can be a link, a toggle, or removable.
---

# Tag

Tags classify. The tone names the register a topic belongs to: **human** for gesture, texture and personal subjects such as photography or a walk; **digital** for tools, systems and code; **passage** for a topic about what changes between two readings, such as a drawing turned into a map or a text and its translation; **neutral** (default) for everything else, like durations or formats. Passage keeps the label neutral and draws the crossing in its border, so use it for one topic at a time.

Tag vs. [Badge](../badge/README.md): a tag is a *topic* (sentence case, pill, can be interactive); a badge is a *status* (uppercase, compact, never interactive).

## The root, and what grows from it

A tag is for saying what something is about, in one or two words. It can lead to more of the same.

What if two tags side by side made a third? *Rain* and *window* might find *waiting*. What if a tag said who had put it there?

[One paragraph, 128 readings](../../examples/root-read.html) shows how far this root can go.

## Examples

### Tones

```html
<div class="mp-cluster" data-gap="2">
  <span class="mp-tag" data-tone="human">Photography</span>
  <span class="mp-tag" data-tone="human">Walks</span>
  <span class="mp-tag" data-tone="passage">Drawing to map</span>
  <span class="mp-tag" data-tone="digital">TypeScript</span>
  <span class="mp-tag" data-tone="digital">Search interfaces</span>
  <span class="mp-tag">45 min</span>
</div>
```

### Interactive

```html
<div class="mp-cluster" data-gap="2">
  <a class="mp-tag" data-tone="digital" href="#components">#design-tokens</a>
  <button class="mp-tag" type="button" data-tone="human" aria-pressed="true">Essays</button>
  <button class="mp-tag" type="button" aria-pressed="false">Tools</button>
  <span class="mp-tag" data-tone="digital">
    OKLCH
    <button class="mp-tag__remove" type="button" aria-label="Remove OKLCH">×</button>
  </span>
</div>
```

## Accessibility

- Filter tags are `<button aria-pressed>`; the pressed state shows a ring, not just a color change.
- The remove button needs a specific label ("Remove OKLCH"), not just "×". It's 24×24px (WCAG 2.5.8).
- Tag text on its tint is gate-checked at ≥4.5:1 for every tone in both modes.
- The passage border is decoration: the label must name the crossing. In forced-colors mode the gradient disappears and the border is drawn in the system text color.

## API

<!-- GENERATED:API -->
_Generated from `tag.css` by `npm run build:components` — do not edit this section by hand._

**Classes**

| Class | Kind |
|---|---|
| `.mp-tag` | root |
| `.mp-tag__remove` | part of `.mp-tag` |

**Attributes**

| Attribute | Values |
|---|---|
| `data-tone` | `human` · `digital` · `passage` |

**States styled** — `:focus-visible` `:hover` `[aria-pressed="true"]`

**Component tokens** (override on an instance to restyle it)

| Property | Default |
|---|---|
| `--mp-tag-bg` | `var(--color-bg-tertiary)` |
| `--mp-tag-fg` | `var(--color-text-secondary)` |

**Design tokens consumed** — `--border-width-medium` `--border-width-thin` `--color-bg-hover` `--color-bg-primary` `--color-bg-tertiary` `--color-digital-bg` `--color-digital-text` `--color-human-bg` `--color-human-text` `--color-passage-end` `--color-passage-start` `--color-text-primary` `--color-text-secondary` `--focus-ring` `--focus-ring-offset` `--font-sans` `--leading-label` `--radius-full` `--space-1` `--space-2` `--space-3` `--text-small` `--text-xs` `--transition-fast` `--weight-medium`
<!-- /GENERATED:API -->
