# Design constraints

The site follows the product owner's visual system: a light wall (`--putz`),
dark slabs (`--smoke`) and `--ink` for action; there is no accent colour (the
maintainer's decision). [tokens.css](../src/styles/tokens.css) owns the palette, type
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
- Buttons (`.btn`) are a tint of their text colour that fills on hover;
  `.btn--light` is the form on the slab. Only the send button is filled from the
  start. Preserve the ordinary rounded-corner fallback for `corner-shape: squircle`.
- `.text-link` is the inline link on the wall, with a 44px tap area. It is
  underlined; from 861px with a fine pointer the underline shows on hover and
  focus only. The email address below the form is always underlined. Links do
  not grow. [Link.astro](../src/components/Link.astro) is the footer link: muted,
  `--putz` on hover and focus.
- Focus rings are `--ink` on the wall and `--putz` on the slab and on the navbar
  while it stands on the hero.
- Use [Icon.astro](../src/components/Icon.astro) for icons, with `name="github"`
  or `name="external-link"`. Add `inline` when an icon sits in text. SVG artwork
  stays in [src/assets/icons](../src/assets/icons/).
- Preserve the self-hosted Manrope [SIL Open Font License](../public/fonts/manrope/OFL.txt)
  when redistributing fonts.

## Navigation

- On the homepage the navbar stands on the hero in `--smoke` with light text.
  Once the hero has left, and on every other page from the start, it is
  translucent `--putz` with a blur and a `--linie` border. Its height
  (`--header-height`) feeds the hero height and every anchor's `scroll-margin-top`;
  change them together, or anchors land behind it.
- The language toggle is one link that names the other language in that
  language. It works without JavaScript.
- Below 861px the navbar has no request button. The hero carries it; once that
  button has left the window a round icon button appears bottom right and fades
  out before the contact section. Keyboard focus keeps it visible. Without
  JavaScript it stays hidden.
- Compact controls keep a 44px tap area at the default browser font size.

## Motion

Motion uses `opacity` and `transform` only. Hover transitions that move
something sit inside `@media (hover: hover)`.

Motion stays quick: a visitor waits for every animation. Content that enters
takes 300 ms (`--motion-duration-reveal`), and siblings start 60 ms apart. A
long move may take 400 ms, and a sequence of several parts 500 ms in all.
Nielsen Norman Group puts appearing content at 200 to 300 ms, keeps 400 ms for
big movements and calls 500 ms a drag; Carbon keeps a staggered group within
500 ms in total. Calm comes from soft starts and from little moving at once,
not from long durations.

- **Hero.** It stands at once: no arrival, no reveal.
- **Anchors.** [PageMotion.svelte](../src/components/PageMotion.svelte) scrolls
  same-page links with a critically damped spring
  ([motion.ts](../src/lib/motion.ts)) to the position a native jump reaches, then
  focuses the target. Wheel, touch and scroll keys cancel it. During a ride
  `<html>` carries `is-riding` and reveals rest; `ride-end`
  fires on `document` afterwards. The skip link is left to the browser.
- **Reveals.** `.reveal` elements fade in where they stand, at every width. Only
  the three pillars in 03 also move: they come down from above
  (`--reveal-from`). Each one plays once per page
  view: only what lies below the window on load is armed. Content already in
  view after a ride or a language switch stands at once.
- **About heading.** [AboutHeading.svelte](../src/components/AboutHeading.svelte)
  keeps a fixed prefix and rolls its three words upwards. Screen readers get one
  complete static heading. A button that is visible on keyboard focus pauses the
  roll; so do a resting pointer and a tap. Keep the word field as wide as the
  longest word.
- **Contact entry.** From 861px the introduction first stands centred, measured
  on its set text, then moves left in 400 ms with a soft start and end. The
  form fades in where it stands, starting 100 ms later, so the entry takes
  500 ms in all and has no wait before it. The waiting form is only transparent:
  never `inert`, hidden from assistive technology or blocked. Focus inside it
  starts the entry at once, without the 100 ms. Nothing moves focus.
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

- Fields are transparent with a `--linie` underline. Each real label rests in
  its empty field and moves above it on focus, on a value and on autofill; the
  blank `placeholder` is the hook for that.
- Focus doubles the underline in `--ink`; the fields have no other focus ring.
  Errors keep `--error` and must not change field dimensions: every field has a
  reserved error slot, and the email and message slots hold an `aria-hidden`
  sizing copy next to the live message.
- The message starts at one line and grows to eight before it scrolls; native
  `field-sizing` handles this where supported, with a measurement fallback.
- The send button is full width below 861px, with the email alternative below
  it. From 861px the alternative stands left of the button; the button stays
  first in the focus order. While sending the button keeps its label at half
  opacity.

## Preferences

- **Reduced motion:** no reveals, word roll, spring, entry, fades or view
  transitions; every element is in its final state from the start. The global
  override switches every transition off, colour included, and must keep
  beating scoped component styles. View transition animations are opted into with `prefers-reduced-motion: no-preference`.
- **More contrast:** `--linie` becomes `--stone`, the scrolled navbar gets an
  `--ink` border and muted footer text becomes `--putz`.
- **No JavaScript:** the final layout, all three About words, a visible form and
  ordinary anchor jumps.
