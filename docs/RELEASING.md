# Releasing

The CDN is the only distribution channel (npm publishing isn't set up), and jsDelivr serves whatever a git ref points at. **A release is a git tag.** Everything below exists so that the tag points at a commit that is built, tested and documented.

## 1. Before tagging

- [ ] `npm ci && npm test` passes locally. It builds everything, validates the HTML, type-checks the generated types, then runs axe in both themes, link integrity, and keyboard, motion and touch behavior in Chromium, Firefox and WebKit. Visual baselines run in CI's Playwright container (`visual` job).
- [ ] `npm run build:system` leaves `git status` clean. CI checks this too, but it's faster to catch locally.
- [ ] CI is green on the commit you are about to tag.
- [ ] `CHANGELOG.md`: move everything under `[Unreleased]` into a new `## [x.y.z] — YYYY-MM-DD` section. Use the date you tag, not the date you started.
- [ ] A **breaking** change has a migration note, and the version bumps major. Breaking means a token or component class/attribute is renamed or removed (see `CLAUDE.md`). Deprecations ship in a minor release first.
- [ ] Bump the version and every pin in **one release commit**, before tagging. `npm run test:build` fails when any CDN link differs from `package.json`, and it accepts an untagged version only while `CHANGELOG.md` has its `## [x.y.z]` heading. In that commit:
  - set `version` in `package.json`, both root version fields in `package-lock.json` and `$version` in `tokens/membrane.tokens.json`. The generated CSS headers, `manifest.json`, `tokens.resolved.json`, `llms.txt` and the manifest `install` block read from it (the `CDN` constant in `scripts/build-components.mjs` derives from it), so run `npm run build:system`;
  - update the hand-written pins (`@x.y.z`): `README.md` (Quick Start), `DESIGN-SYSTEM.md` §6.1 and the brand-file CDN path in §10.3, the install snippet in `showcase/index.html`, `docs/composition/generative.md`, this guide and the comments in `examples/*.html`. `npm run test:build` lists any you missed.
- [ ] Update the hand-written version strings: the version badge at the top of `README.md` and any "in development" note in its installation section, the header line of `DESIGN-SYSTEM.md` (`> **Version x.y · Month YYYY**`) and the opening version and “Install vx.y.z” labels in `showcase/index.html`.
- [ ] If the version or anything visual in the card changed: `npm run render:social`, look at `showcase/assets/idcesares-social-design-system-og.png`, and commit it.
- [ ] Look at the showcase once in a real Safari and a real Firefox. The suite runs their engines headless, which can't judge what a person sees. Things to check:
  - the accordion animates (or snaps cleanly);
  - the menu sits under its button;
  - the theme toggle crossfades;
  - fonts load with no visible jump;
  - print preview of `examples/article.html`.

## 2. Tag

```bash
git switch master && git pull
version="v$(node -p 'require("./package.json").version')"
git tag -a "$version" -m "$version"
git push origin "$version"
```

Optionally, create a GitHub release from the tag and paste the changelog section into it.

## 3. CDN

jsDelivr resolves tags as semver, so after the first tag these URLs work:

| URL | Serves | Use for |
|---|---|---|
| `…/gh/idcesares/The-Membrane-Palette@3.0.0/membrane.css` | exactly that release | **Public install snippets**, and apps that upgrade deliberately |
| `…/gh/idcesares/The-Membrane-Palette@3/membrane.css` | latest `3.x.y` | Optional. Fixes and additions arrive; breaking changes never do |
| `…/gh/idcesares/The-Membrane-Palette/membrane.css` | latest commit on the default branch | Not an install target |

`v2.2.0` was the first identifiable release tag; `v3.0.0` is the current one. jsDelivr accepts `@3.0.0` (and `@3`, which resolves to the latest `3.x.y` tag). Public snippets use the exact release so they do not follow the default branch.

Append `.min.css` / `.min.js` to any file for jsDelivr's minified copy: `membrane.min.css`, `components/membrane.min.js`.

The pins name the tag the release commit is about to receive, so they resolve as soon as the tag is pushed. Between that commit and the push they 404; push the tag right after merging.

- [ ] jsDelivr caches version ranges for up to 7 days. To make `@3` pick up the new tag right away, purge it:
  `curl https://purge.jsdelivr.net/gh/idcesares/The-Membrane-Palette@3/membrane.css` (repeat for each file you changed).

## 4. Site

Cloudflare's Workers Builds integration builds and deploys the site from the repository on push, so merging to `master` normally updates it. To deploy by hand:

```bash
npm run deploy   # builds, then wrangler deploy → Cloudflare Workers static assets (needs `wrangler login` once)
```

- [ ] Check that the following work on the live site:
  - `/`;
  - `/guides/overview.html`, `/#living` and `/examples/art-direction.html#pedido`;
  - `/examples/starter.html`;
  - a missing path, which should show the 404 page;
  - `/llms-full.txt`;
  - the social preview, using any link-preview debugger on the home URL.
- [ ] `curl -I https://membrane-palette.dcesares.dev/membrane.css` shows the `_headers` values: `nosniff` and `Access-Control-Allow-Origin`.

## 5. After

- [ ] Add an empty `## [Unreleased]` section back to the top of `CHANGELOG.md`.
- [ ] Check [the overview](README.md) and the [visual studies](../examples/art-direction.html) from the live navigation.
