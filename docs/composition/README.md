# Composing with Membrane

What deserves attention here? Use [Voice](../../VOICE.md) to locate the thought, then decide how much the words, image, spacing and behavior each need to do. A photograph may ask for quiet. A critical decision may need its consequence beside the action. Choose the medium and density accordingly.

For a mixed body of work, start with the [starter page](../../examples/starter.html). For a collection of images, see [personal photography](creative-latitude.md#personal-photography-and-social-graphics). For a working tool, see the [resource explorer](../../examples/resource-explorer.html). The references below are available by purpose. Use the relevant parts independently.

## Choose the closest reference

| Intent | Start here | Composition move |
|---|---|---|
| Bring different pieces together | [Starter](../../examples/starter.html) | Use a shared detail to connect a drawing, an essay and a tool |
| Frame a photograph | [Photography](creative-latitude.md#personal-photography-and-social-graphics) | Keep the frame intact and give the caption a reason to be there |
| Invite someone to learn | [Workshop](../../examples/workshop.html) | Human opening, a visible learning journey, practical preparation |
| Explain a research question | [Research explainer](../../examples/research-explainer.html) | Question, relationship diagram, method, limitation |
| Present an argument | [Presentation](../../examples/presentation.html) · [PDF](previews/keep-the-question-in-view.pdf) | Illustrated cover, paired trace and interpretations, translation diagram, method, qualification and discussion |
| Give a piece a life in time | [Living Membrane](living.md) · [Films](../../examples/art-direction.html#filmes) | Choose a rhythm for a Story, a reader interaction or a still impression |
| Direct a post, series, cover or card | [Art direction](art-direction.md) · [Studies](../../examples/art-direction.html) | Change the assignment and compare what stays, what disappears and what the viewer can do |
| Adapt an exercise for social | [Social kit](../../examples/social-kit.html) | Square profile crop, three vertical Stories and a 4:5 feed post |
| Find and inspect a resource | [Resource explorer](../../examples/resource-explorer.html) | Search/filter, adaptive list/detail, bilingual content and recoverable sample states |
| Enter, review and confirm information | [Form journey](../../examples/form-journey.html) | Focused error summary, retained answers, review/edit, local failure/retry and confirmation |
| Give a piece visual character | [Visual language](../../examples/visual-language.html) | Original organic/structural motifs across a website opening, presentation cover and teaching card; editable SVG catalog |
| Publish an essay | [Article](../../examples/article.html) | Reading measure, progressive explanation, pull quote |
| Help someone inspect a system | [Dashboard](../../examples/dashboard.html) | Overview, comparisons, detail, action |
| Let a component become something else | [Seven roots](roots.md) | Start from what the person does and ask *what if* |
| Generate a piece on demand | [Generating on demand](generative.md) · [Starter](../../examples/generative-starter.html) · [Specimen](../../examples/generated-specimen.html) | State the idea first, choose the form from it, load only Membrane, check the result with `npm run check:generated` |

The composition references contain **ILLUSTRATIVE** content. They are specimens, not an announced workshop, an actual study, a research finding or a portfolio claim. The explorer and form journey demonstrate local interactions and transmit no information. Replace sample copy with verified content before public use. The sample labels belong in screenshots and exports as well as in source. See [complete task patterns](../patterns/README.md) for behavior, adaptation and recovery, and [accessibility evidence](../accessibility/README.md) for coverage and outstanding manual checks.

## Choose the register by meaning

| Register | When it helps | How it appears |
|---|---|---|
| Human | Gesture, emphasis, participation, interpretation | Fraunces-led opening, human text/accent roles, generous pauses |
| Digital | Code, method, architecture, precision | Mono labels or code, digital text/accent roles, aligned detail |
| Membrane | A relationship between two ways of seeing the same thing | Warm neutral canvas, a visible relationship between the two registers |

Registers can meet on a single canvas. A research diagram can show a human question, a digital record and the interpretation connecting them. Labels and structure must explain the relationship even without color. Teal is also the link/action color; its presence alone does not make a section technical. Use semantic tokens for every role and follow the [visual specification](../../DESIGN-SYSTEM.md).

## Reusable composition moves

- **Opening + one support.** Lead with a meaningful heading and one explanation, image or next action. Let the heading establish the first read. Avoid adding equal-weight cards around it.
- **Question → translation → consequence.** Show what a person experiences, how a system represents it, and what that representation leaves out. The explainer demonstrates this with a labeled three-part diagram and a prose equivalent.
- **Journey + preparation.** Show an ordered learning path and a short preparation list. Use a plain ordered list for an agenda; reserve Steps and its current/completed states for real progress.
- **Evidence + qualification.** Keep method, source and limitation next to the claim. Put a comparison in a table or chart when the relationship matters; use a prominent number only when the number itself is the point.
- **Change of pace.** In a deck or long page, alternate open statements and structured detail. Repeat margins and type roles while varying the composition. An identical card grid on every canvas erases emphasis.
- **One next step.** End with a specific action or question. Use one primary terracotta action per view; references and secondary navigation can be ordinary links.

Compose with `.mp-container`, `.mp-stack`, `.mp-cluster`, `.mp-grid` and existing components first. Local CSS can arrange diagrams and page geometry using semantic tokens. Keep those rules in a page stylesheet, outside the component library; use component knobs when an instance needs adjustment. Do not invent new `mp-*` classes or attribute values.

`npm run build:components` checks every `examples/*.css` stylesheet against the same color/token contract as the library: no raw colors, unknown tokens, Tier 1 primitives or deprecated tokens. Local custom properties must use `--composition-*` (or existing `--mp-*` component knobs) and be declared in the same file. Design-token values remain defined only in the token JSON. Geometry such as aspect ratios and paper dimensions can be literal.

## Formats and density

These are starting points, not new token values or universal limits. The [creative latitude guide](creative-latitude.md) explains when to adapt them.

| Format | Starting composition | Adaptation rule |
|---|---|---|
| Web page | Fluid container; reading copy near the existing `--measure` (65ch) | Reflow diagrams and columns at narrow widths; preserve the DOM reading order |
| Editorial slide | 16:9; one idea; usually no more than 30 words | Cut copy before reducing type. The presentation reference prints as six landscape pages |
| Evidence or technical slide | Question + one diagram/table + method or source + qualification | More than 30 words is valid when needed for interpretation; inspect the full-size export and keep the first read obvious |
| Social profile | 1080×1080 source with a circle crop | Center the face within the circle, preview at thumbnail size and use the actual photograph |
| Story sequence | 1080×1920 per frame, one action per frame | Reserve space for platform UI and let the change in artwork advance the exercise |
| Feed post | 1080×1350, portrait | Give the first line a clear focal point. Keep supporting detail in the caption or a follow-up card |
| Poster or one-pager | A4/A3 portrait; opening, evidence, reading path, provenance | Inspect a print at its intended size. Keep captions and source text readable; split the piece before shrinking them |

For fixed canvases, choose type and margins relative to the available short side, then check the actual export. Web `clamp()` sizes depend on the viewport and do not automatically become a print scale. The presentation sets print-specific layout and type from existing tokens. Its screen view reflows vertically, rather than scaling a tiny slide to fit a phone.

The deck uses the named `membrane-slide` print page. Its landscape size, zero margins and hidden navigation apply only to the presentation; the workshop and research page retain the reader's selected paper size and their own header/footer.

For pt-BR, adapt the wording and set `lang="pt-BR"`; allow longer labels to reflow and use `Intl` for dates and numbers. Translate the sample-content labels too. Follow [VOICE.md](../../VOICE.md) for register, [PROFILE.md](../../PROFILE.md) for personal facts, and [BRAND-VOICE.md](../../BRAND-VOICE.md) for public expression.

## Presentation and social references

The presentation uses a consistent grid and type hierarchy across six layouts. The cover introduces the motif. The evidence slide pairs one visible trace with several possible readings. The translation slide makes the relationship directional, and the split method slide gives the steps a separate reading order. A dark caveat frames the limit before the deck closes with a prompt. Compare how IBM applies a shared grid across different compositions. [IBM Design Language layout](https://www.ibm.com/design/language/layout/overview/) · [IBM Developer presentation templates](https://www.ibm.com/brand/experience-guides/developer/implementation/templates/)

The social kit keeps the drawing exercise recognizable across formats. The profile uses a tight photographic crop and a thumbnail check. The feed post gives the exercise a single strong opening. The Story sequence uses a curved line, a routed line and an overlay so each frame adds an instruction. Spotify Wrapped’s recurring motif across individual share cards was a reference for keeping the sequence recognizable. [Spotify Wrapped design](https://newsroom.spotify.com/2024-12-04/10-years-spotify-wrapped/) Essential Story copy occupies the central area, using Meta's paid placement guidance as a conservative reference. Check the final overlay in the target placement. [Meta Instagram Stories image guidance](https://en-gb.facebook.com/business/ads-guide/update/image/instagram-story)

## Inspect before handing over

Open the HTML references in a browser; they load local fonts and `membrane.css`. Review the actual render with the [visual rubric](rubric.md), in both themes and at 360px. Check keyboard navigation and enlarged text. Print the presentation using the browser's landscape CSS page size and review all six pages.

Preview images are entry points, not visual regression baselines. Regenerate them after changing the examples or their appearance:

```bash
npm run build:system
npm run render:composition
npm run render:social-kit
```

| Reference | Light preview | Dark preview |
|---|---|---|
| Workshop opening | [Light](previews/workshop-light.png) | [Dark](previews/workshop-dark.png) |
| Research opening and diagram | [Light](previews/research-explainer-light.png) | [Dark](previews/research-explainer-dark.png) |
| Presentation opening | [Light](previews/presentation-light.png) | [Dark](previews/presentation-dark.png) |
| Resource explorer | [Light](previews/resource-explorer-light.png) | [Dark](previews/resource-explorer-dark.png) |
| Form journey | [Light](previews/form-journey-light.png) | [Dark](previews/form-journey-dark.png) |
| Visual language | [Light](previews/visual-language-light.png) | [Dark](previews/visual-language-dark.png) |

The renderer also captures a phone preview for each reference and each of the six presentation canvases in both themes. Those images sit beside the previews above. Open the source HTML to inspect the complete examples; the presentation's opening image is not a view of the whole deck.

### Workshop: a question and a journey

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="previews/workshop-dark.png">
  <img src="previews/workshop-light.png" alt="Workshop opening: a large Fraunces question on the left, a preparation panel on the right, and an ordered learning journey below. All content is labeled illustrative.">
</picture>

### Research: the relationship is the visual

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="previews/research-explainer-dark.png">
  <img src="previews/research-explainer-light.png" alt="Research explainer: a question above three labeled views of an action: human experience, interpretation at the membrane and a limited digital record. The conceptual example claims no study or findings.">
</picture>

### Presentation: an argument across six canvases

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="previews/presentation-dark.png">
  <img src="previews/presentation-light.png" alt="Opening canvas of an illustrative presentation: Keep the question in view. A large serif heading and Passage illustration share the canvas.">
</picture>

## Relationship to RSE

This layer adapts the approach of the [RSE composition system](https://github.com/idcesares/RSE-Design-System/tree/main/docs/composition): intent routes, rendered references, adaptable defaults and review of finished work. Membrane supplies its own visual grammar, registers and factual authorities. RSE's institutional palette, typography, motifs and copy requirements do not apply here.
