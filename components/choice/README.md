---
name: Choice
category: Forms
status: stable
summary: Checkbox and radio controls drawn in the brand style, inside a clickable .mp-choice label row with optional description. Short radios can share one row as pills.
---

# Choice

`.mp-checkbox` and `.mp-radio` restyle the native inputs — they stay real form controls, so keyboard support, form submission and validation all work for free. Wrap each one, together with its text, in `<label class="mp-choice">` so the whole row is clickable.

Checked controls use the teal **digital** register (`--color-action-secondary`), keeping terracotta reserved for the one primary action on the page.

## When to use

- Checkbox: independent on/off options, or multi-select from a list.
- Radio: exactly one option from a short list (2–5). Longer lists → a `<select>`.
- Radio **pills** (`.mp-choice-group`): two to five short options that change what is already on screen, such as a drawing or the order of a list.
- A setting that applies immediately → [Switch](../switch/README.md).

## The root, and what grows from it

A choice is for answering. The answer belongs to the person, and they can change their mind. Checkboxes, radios and pills are the versions to reach for when the options are clear and someone knows what they came to say.

What if an answer showed what it leaves out? Picture a frame sliding along a street. Every photograph you keep leaves somebody leaning at the edge. What if you saw the class’s answers only after giving yours?

[One street, 128 answers](../../examples/root-respond.html) shows how far this root can go.

## Examples

### Checkboxes

```html
<fieldset class="mp-fieldset">
  <legend class="mp-fieldset__legend">Send me</legend>
  <label class="mp-choice"><input class="mp-checkbox" type="checkbox" checked> New essays</label>
  <label class="mp-choice">
    <input class="mp-checkbox" type="checkbox">
    <span>Walk invitations<span class="mp-choice__description">About once a month, never more.</span></span>
  </label>
  <label class="mp-choice"><input class="mp-checkbox" type="checkbox" disabled> Product updates (paused)</label>
</fieldset>
```

### Radios

```html
<fieldset class="mp-fieldset">
  <legend class="mp-fieldset__legend">Audience</legend>
  <label class="mp-choice"><input class="mp-radio" type="radio" name="choice-audience" checked> Readers</label>
  <label class="mp-choice"><input class="mp-radio" type="radio" name="choice-audience"> Developers</label>
  <label class="mp-choice"><input class="mp-radio" type="radio" name="choice-audience"> Researchers</label>
</fieldset>
```

### Pills

```html
<fieldset class="mp-fieldset">
  <legend class="mp-fieldset__legend">Show the walk as</legend>
  <div class="mp-choice-group">
    <label class="mp-choice"><input class="mp-radio" type="radio" name="choice-walk" checked> A drawing</label>
    <label class="mp-choice"><input class="mp-radio" type="radio" name="choice-walk"> A map</label>
    <label class="mp-choice"><input class="mp-radio" type="radio" name="choice-walk"> Both</label>
  </div>
</fieldset>
```

## Pills, tabs or tags?

| What changes | Use |
|---|---|
| The same thing, seen another way. The question and the drawing stay. | Radio pills |
| A different panel takes the place of the last one | [Tabs](../tabs/README.md) |
| Several filters can be on together | [Tags](../tag/README.md) with `aria-pressed` |
| An answer the person sends later, or options that need a sentence each | Radios in a column |

Pills wrap to a second row when they run out of room. If that happens on a phone, shorten the words or use the column.

## Accessibility

- Group related controls in a `<fieldset>` with a `<legend>` — the legend is announced with each option.
- Pills are the same native radios: Tab reaches the group, arrow keys move and choose, and each pill grows to 44px on touch screens. When a choice changes something nearby, say what changed in text too, in a `role="status"` or `aria-live="polite"` line.
- Indeterminate ("some selected") is set from script: `checkbox.indeterminate = true`.
- Under Windows High Contrast the controls revert to native rendering so the checked state stays visible.

## API

<!-- GENERATED:API -->
_Generated from `choice.css` by `npm run build:components` — do not edit this section by hand._

**Classes**

| Class | Kind |
|---|---|
| `.mp-choice` | root |
| `.mp-checkbox` | root |
| `.mp-radio` | root |
| `.mp-choice-group` | root |
| `.mp-choice__description` | part of `.mp-choice` |

**States styled** — `:checked` `:disabled` `:focus-visible` `:hover` `:indeterminate` `[aria-invalid="true"]`

**Component tokens** (override on an instance to restyle it)

| Property | Default |
|---|---|
| `--mp-choice-size` | `1.25rem` |
| `--mp-choice-bg` | `var(--color-bg-primary)` |
| `--mp-choice-border` | `var(--color-border-input)` |
| `--mp-choice-border-hover` | `var(--color-text-secondary)` |
| `--mp-choice-checked` | `var(--color-action-secondary)` |
| `--mp-choice-mark` | `var(--color-text-on-accent)` |
| `--mp-choice-group-track` | `var(--color-bg-tertiary)` |
| `--mp-choice-group-fg` | `var(--color-text-secondary)` |
| `--mp-choice-group-fg-hover` | `var(--color-text-primary)` |
| `--mp-choice-group-bg-selected` | `var(--color-action-secondary)` |
| `--mp-choice-group-fg-selected` | `var(--color-text-on-accent)` |

**Design tokens consumed** — `--border-width-medium` `--border-width-thin` `--color-action-secondary` `--color-bg-primary` `--color-bg-tertiary` `--color-border-input` `--color-error` `--color-text-on-accent` `--color-text-primary` `--color-text-secondary` `--focus-ring` `--focus-ring-offset` `--font-sans` `--leading-body-lg` `--leading-label` `--leading-small` `--radius-full` `--radius-sm` `--size-control-sm` `--size-touch-target` `--space-1` `--space-2` `--space-3` `--space-4` `--state-disabled-opacity` `--text-body` `--text-small` `--transition-fast` `--transition-state` `--weight-medium`
<!-- /GENERATED:API -->
