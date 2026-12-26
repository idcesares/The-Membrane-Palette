---
name: Text
category: Layout
status: stable
summary: Tone (muted, subtle, human, digital, passage) and reading measure for running copy — combine with the .type-* size classes instead of writing inline color or max-width.
---

# Text

Size comes from the typography composites in `tokens/base.css` (`.type-body-lg`, `.type-small`, …); `.mp-text` adds the two things pages otherwise hand-code: **which text color** and **how wide a line may run**. It also removes the default paragraph margin, because spacing belongs to the surrounding [Stack](../layout/README.md).

| Tone | Token | Use |
|---|---|---|
| *(none)* | inherits | body copy |
| `muted` | `--color-text-secondary` | ledes, descriptions |
| `subtle` | `--color-text-tertiary` | metadata, timestamps |
| `human` | `--color-human-text` | warm emphasis, overlines |
| `digital` | `--color-digital-text` | technical emphasis |
| `passage` | `--color-text-primary`, stroke `--color-passage-start` → `--color-passage-end` | an inline detail worth a second look, such as what changes between two readings |

Use `passage` on a short inline span, once in a passage of text. The stroke draws the eye; the words must already carry the meaning.

## The root, and what grows from it

Text is for taking something in at a comfortable pace. Tone and measure are the versions to reach for when the words already say what they need to.

What if every word could become something else? Touch *hurry* and a snail crosses the page. What if a word could be read alone for a moment, larger than the rest, and then go back to its line?

[One paragraph, 128 readings](../../examples/root-read.html) shows how far this root can go.

## Examples

### Tones and measure

```html
<div class="mp-stack" data-gap="2">
  <p class="mp-text type-label" data-tone="human">Field note</p>
  <h3 class="type-h3">From a drawing to a map</h3>
  <p class="mp-text type-body-lg" data-tone="muted" data-measure>Both routes start and end at the same corner. Only the drawing keeps <span class="mp-text" data-tone="passage">the puddle by the first bend</span>.</p>
  <p class="mp-text type-small" data-tone="subtle">Updated 3 days ago · <span class="mp-text" data-tone="digital">v2.1</span></p>
</div>
```

## Accessibility

- Every tone is a gate-checked text token (≥ 4.5:1 on page and card surfaces in both modes). Passage text keeps the primary text color; its stroke is gate-checked at ≥ 3:1.
- In forced-colors mode the passage stroke becomes a plain underline.
- `data-measure` keeps lines near 65 characters (WCAG 1.4.8 guidance for readable text).

## API

<!-- GENERATED:API -->
_Generated from `text.css` by `npm run build:components` — do not edit this section by hand._

**Classes**

| Class | Kind |
|---|---|
| `.mp-text` | root |

**Attributes**

| Attribute | Values |
|---|---|
| `data-tone` | `muted` · `subtle` · `human` · `digital` · `passage` |
| `data-measure` | boolean — presence enables it |

**Design tokens consumed** — `--border-width-medium` `--color-digital-text` `--color-human-text` `--color-passage-end` `--color-passage-start` `--color-text-primary` `--color-text-secondary` `--color-text-tertiary` `--measure`
<!-- /GENERATED:API -->
