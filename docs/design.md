# Design constraints

The site follows the product owner's visual system: a light wall (`--putz`),
dark slabs (`--smoke`) and one colour for action (`--akzent`). [tokens.css](../src/styles/tokens.css) owns the palette, type
scale, spacing and motion tokens. [global.css](../src/styles/global.css) imports
them and owns base styles, shared controls, scroll reveals and view transitions.

## Surfaces and type

- The wall carries text in `--ink` and `--graphit`. The hero slab and the footer
  use `.stein`: plain `--smoke`, without the visual system's stone texture (the
  maintainer's decision). On the slab, text is `--putz` or a shade of it written
  as `rgba(var(--putz-rgb), …)`; `opacity` would multiply on nested elements.
- Manrope is the only typeface. It has no italic, so no style sets
  `font-style: italic`; the browser would fake the slant. `<em>` stays upright
  and takes `font-weight: bolder`.
- Two sections are always `2 × --section-y` apart. Sections are as high as their
  content; nothing snaps.
- Buttons are small slabs (`.btn`): `--platte-hell` surface, `--akzent` border
  and label, filled with `--akzent` on hover and while pressed. Preserve the
  ordinary rounded-corner fallback for `corner-shape: squircle`.
- `.text-link` is the inline link on the wall. [Link.astro](../src/components/Link.astro)
  is the footer link: no underline, 44px tap area, and the footer sets its hover
  colour (`--link-hover`) and the point it grows from (`--link-origin`).
- Use [Icon.astro](../src/components/Icon.astro) for icons, with `name="github"`
  or `name="external-link"`. Add `inline` when an icon sits in text. SVG artwork
  stays in [src/assets/icons](../src/assets/icons/).
- Preserve the self-hosted Manrope [SIL Open Font License](../public/fonts/manrope/OFL.txt)
  when redistributing fonts.

## Navigation

- The navbar always stands on the wall. It is transparent at the top and gets
  the wall colour with a `--linie` border once the page runs under it. Its height
  (`--header-height`) feeds the hero height and every anchor's `scroll-margin-top`;
  change them together, or anchors land behind it.
- The language toggle is one link that names the other language in that
  language. It works without JavaScript.
- Below 861px the contact button floats at the bottom and fades out before the
  contact section. Keyboard focus keeps it visible.
- Compact controls keep a 44px tap area at the default browser font size.

## Motion

Motion uses `opacity` and `transform` only. Hover transitions that move
something sit inside `@media (hover: hover)`.

- **Hero.** The slab lands once per page load and its shadow drifts a little
  while the page scrolls. A language switch marks the new hero `is-settled`, so
  the arrival does not replay.
- **Anchors.** [PageMotion.svelte](../src/components/PageMotion.svelte) scrolls
  same-page links with a critically damped spring
  ([motion.ts](../src/lib/motion.ts)) to the position a native jump reaches, then
  focuses the target. Wheel, touch and scroll keys cancel it. During a ride
  `<html>` carries `is-riding` and reveals and the hero shadow rest; `ride-end`
  fires on `document` afterwards. The skip link is left to the browser.
- **Reveals.** `.reveal` elements fade up at every width. An element that leaves
  below the window is armed again; one that leaves above stays. Content already
  in view after a ride or a language switch stands at once.
- **About heading.** [AboutHeading.svelte](../src/components/AboutHeading.svelte)
  keeps a fixed prefix and rolls its three words upwards. Screen readers get one
  complete static heading. A button that is visible on keyboard focus pauses the
  roll; so do a resting pointer and a tap. Keep the word field as wide as the
  longest word.
- **Contact entry.** From 861px the introduction first stands centred, measured
  on its set text, then moves left while the form fades in. The waiting form is
  only transparent: never `inert`, hidden from assistive technology or blocked.
  Focus inside it starts the entry at once. Nothing moves focus.
- **Contact result.** After sending, the section's content fades out and the
  message stands alone at the height of the window's middle, inside the section
  ([`messageOffset`](../src/lib/motion.ts)). The section keeps its height and
  nothing scrolls. Focus moves to the message heading, so it is read once; there
  is no live region.
- **Page and language changes.** View transitions. Between pages the old page
  fades out, then the new one fades in, while the navbar stands still. A language
  switch sets `data-language-switch` on `<html>`: both versions cross-fade in
  place, and the blocks are named for that change only, so one whose height
  differs glides. Do not use view transitions inside the contact section: a
  running transition blocks clicks on the whole page.

## Contact fields

- Fields are transparent with a `--linie` underline. Each real label stands
  above its field in label style. From 861px the capitals of the first label
  touch the x-height of the heading: both columns share their first baseline and
  the form is offset by Manrope's `--x-height` and `--cap-height` ratios.
- Focus doubles the underline in `--akzent`; the fields have no other focus ring.
  Errors keep `--error` and must not change field dimensions: every field has a
  reserved error slot, and the email and message slots hold an `aria-hidden`
  sizing copy next to the live message.
- The message starts at one line and grows to eight before it scrolls; native
  `field-sizing` handles this where supported, with a measurement fallback.
- The send button is full width below 861px. While sending it keeps its label at
  half opacity. The email alternative follows below it.

## Preferences

- **Reduced motion:** no arrival, reveals, word roll, spring, entry, fades or
  view transitions; every element is in its final state from the start. Colours
  still fade: the global override limits every transition to colour properties
  and must keep beating scoped component styles. View
  transition animations are opted into with `prefers-reduced-motion: no-preference`.
- **More contrast:** `--linie` becomes `--stone`, the scrolled navbar gets an
  `--ink` border and muted footer text becomes `--putz`.
- **No JavaScript:** the final layout, all three About words, a visible form and
  ordinary anchor jumps.
