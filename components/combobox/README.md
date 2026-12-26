---
name: Combobox
category: Forms
status: beta
summary: A text input that suggests options as you type — accent-insensitive filtering, arrow-key navigation and a result count for screen readers, via membrane.js.
---

# Combobox

For choosing one value from a list too long to scan: a country, a collection, a topic out of fifty. Typing filters the list, ↑/↓ move through the matches and Enter picks one. The person can still type a value that isn't in the list, so it behaves like a text field with help rather than a closed `<select>`.

The input is a normal `.mp-input`, so it inherits sizes, focus, `aria-invalid` and `disabled`. `components/membrane.js` does the rest:

- filters as you type, ignoring case and accents ("educacao" finds "Educação");
- opens on typing, a click, ↓ or Alt+↓, and closes on Escape, Tab or when focus leaves;
- keeps `aria-expanded` and `aria-activedescendant` in sync, and marks the active option with `aria-selected="true"`, as the ARIA pattern specifies;
- writes the match count into the `.mp-combobox__status` live region, in Portuguese when the nearest `lang` starts with `pt` ("Nenhum resultado", "1 resultado", "3 resultados") and in English otherwise. For another language or wording, set `data-mp-empty`, `data-mp-one` and `data-mp-many` on the status element; every `{n}` in `data-mp-many` becomes the count;
- fires `input` and `change` on the field when an option is chosen.

Without the script it is a plain text input and the list stays hidden, so nothing breaks.

## When not to use

- Fewer than about 10 options, or the person must pick from the list → a `<select>` ([Input](../input/README.md)) or radios ([Choice](../choice/README.md)).
- Searching content (pages, articles) rather than choosing a value → a search field and a results page.
- No JavaScript at all on the page → `<input list>` with a `<datalist>`. It's native and unstyleable, but it works everywhere.

## The root, and what grows from it

A combobox is for answering when the list is long and the word is on the tip of your tongue. It suggests, and the person decides, even when the answer isn’t on the list.

What if it showed what almost matched, and said why? What if you searched in one language and a word from another came forward? *Saudade* would find *longing* and *homesickness*, and the space between them.

[One street, 128 answers](../../examples/root-respond.html) shows how far this root can go.

## Examples

### Topic

```html
<div class="mp-field">
  <label class="mp-field__label" for="combo-topic">Collection topic</label>
  <div class="mp-combobox">
    <input class="mp-input mp-combobox__input" id="combo-topic" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="combo-topic-list" aria-describedby="combo-topic-hint" autocomplete="off">
    <ul class="mp-combobox__list" id="combo-topic-list" role="listbox" aria-label="Topics" hidden>
      <li class="mp-combobox__option" id="combo-topic-1" role="option" aria-selected="false">Architecture</li>
      <li class="mp-combobox__option" id="combo-topic-2" role="option" aria-selected="false">Bus stops</li>
      <li class="mp-combobox__option" id="combo-topic-3" role="option" aria-selected="false">Calçadas e esquinas</li>
      <li class="mp-combobox__option" id="combo-topic-4" role="option" aria-selected="false">Light and shadow</li>
      <li class="mp-combobox__option" id="combo-topic-5" role="option" aria-selected="false">Shop windows</li>
      <li class="mp-combobox__option" id="combo-topic-6" role="option" aria-selected="false">Vitrines à noite</li>
    </ul>
    <p class="mp-combobox__empty" hidden>No topics match. You can still use what you typed.</p>
    <p class="mp-combobox__status" role="status"></p>
  </div>
  <p class="mp-field__hint" id="combo-topic-hint">Start typing, or press ↓ to see every topic.</p>
</div>
```

### With hints and an unavailable option

```html
<div class="mp-field">
  <label class="mp-field__label" for="combo-start">Starting point</label>
  <div class="mp-combobox">
    <input class="mp-input mp-combobox__input" id="combo-start" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="combo-start-list" autocomplete="off" placeholder="Praça XV, Arpoador, your street…">
    <ul class="mp-combobox__list" id="combo-start-list" role="listbox" aria-label="Starting points" hidden>
      <li class="mp-combobox__option" id="combo-start-1" role="option" aria-selected="false">Praça XV <span class="mp-combobox__hint">Morning</span></li>
      <li class="mp-combobox__option" id="combo-start-2" role="option" aria-selected="false">Arpoador <span class="mp-combobox__hint">Sunset</span></li>
      <li class="mp-combobox__option" id="combo-start-3" role="option" aria-selected="false" aria-disabled="true">Jardim Botânico <span class="mp-combobox__hint">Closed</span></li>
      <li class="mp-combobox__option" id="combo-start-4" role="option" aria-selected="false" data-mp-value="Your own street">Start from your own street <span class="mp-combobox__hint">Any time</span></li>
    </ul>
    <p class="mp-combobox__empty" hidden>No starting point matches.</p>
    <p class="mp-combobox__status" role="status"></p>
  </div>
</div>
```

## Accessibility

- Follows the WAI-ARIA *editable combobox with list autocomplete* pattern:
  - the input has `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded` and `aria-controls`;
  - the list has `role="listbox"` and an `aria-label`;
  - each option has `role="option"` and a unique `id`.
- Focus never leaves the input. The active option is announced through `aria-activedescendant` and shown with a wash plus an inline-start bar, so color alone isn't the signal.
- The `.mp-combobox__status` region must be in the markup from the start; live regions added later aren't announced.
- `aria-disabled="true"` options stay visible, so the person learns they exist, but they can't be chosen. Put the reason in a `.mp-combobox__hint` ("Closed").
- The chosen value is the option's text. To submit something else, put it in `data-mp-value` on the option.

Manual screen-reader and usability checks have not been recorded for this inventory. See the [accessibility evidence](../../docs/accessibility/README.md) for automated coverage, remaining checks and the result-recording protocol.

## API

<!-- GENERATED:API -->
_Generated from `combobox.css` by `npm run build:components` — do not edit this section by hand._

**Classes**

| Class | Kind |
|---|---|
| `.mp-combobox` | root |
| `.mp-combobox__input` | part of `.mp-combobox` |
| `.mp-combobox__list` | part of `.mp-combobox` |
| `.mp-combobox__empty` | part of `.mp-combobox` |
| `.mp-combobox__option` | part of `.mp-combobox` |
| `.mp-combobox__hint` | part of `.mp-combobox` |
| `.mp-combobox__status` | part of `.mp-combobox` |

**States styled** — `:hover` `[aria-disabled="true"]` `[aria-expanded="true"]` `[aria-selected="true"]` `[hidden]`

**Component tokens** (override on an instance to restyle it)

| Property | Default |
|---|---|
| `--mp-combobox-max-height` | `16rem` |

**Design tokens consumed** — `--border-default` `--border-width-medium` `--border-width-thick` `--color-bg-active` `--color-bg-elevated` `--color-bg-hover` `--color-focus` `--color-text-primary` `--color-text-secondary` `--duration-fast` `--duration-normal` `--elevation-overlay` `--font-sans` `--radius-md` `--radius-sm` `--size-control-sm` `--size-touch-target` `--space-1` `--space-10` `--space-2` `--space-3` `--space-5` `--state-disabled-opacity` `--text-small` `--text-xs` `--transition-enter` `--transition-exit` `--z-dropdown`
<!-- /GENERATED:API -->
