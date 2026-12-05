# Design constraints

[tokens.css](../src/styles/tokens.css) owns shared design tokens, including the
responsive navigation height. [global.css](../src/styles/global.css) imports them
and owns base styles and shared controls.

Use [Icon.astro](../src/components/Icon.astro) for icons, with `name="github"`
or `name="external-link"`. Add `inline` when an icon sits in text: the shared
`.icon--inline` style sets a `1.1em` size, `vertical-align: middle`, and a
`0.25em` margin on both inline sides (a typical word-space width). SVG artwork
stays in [src/assets/icons](../src/assets/icons/).

[Link.astro](../src/components/Link.astro) uses `text-decoration: underline`
with a `0.2em` offset directly on the link.

Manrope has no italic, so no style sets `font-style: italic`; the browser would
fake the slant. `<em>` stays upright and takes `font-weight: bolder` in
[global.css](../src/styles/global.css): weight 400 inside the weight-300 section
headings, weight 700 in body text of weight 400 or 500. The footer tagline is
plain upright text without emphasis.

Adjust motion centrally with its `--motion-duration-*`, `--motion-ease*`, and
`--motion-distance-*` and `--motion-scale-icon` tokens. Contact-error feedback
converts the computed normal duration from seconds or milliseconds to the
milliseconds required by the Web Animations API. External-link icons fade and grow from a slightly smaller size
on desktop hover or keyboard focus; mobile and tablet keep them static. Reduced
motion removes transitions and displacement.

[AboutHeading.svelte](../src/components/AboutHeading.svelte) keeps one fixed prefix
and cycles its three suffixes downwards using the shared word-duration token.
Screen readers receive one complete
static heading; reduced motion and no JavaScript display all three words without
animation. Keep the suffix area wide enough for the longest word to avoid shifts.

Contact fields use transparent surfaces with only a bottom border. Keep each real
label associated with its control: it occupies the placeholder position when
empty and moves above the value on focus, filled input or autofill. Labels remain
smaller than the input text. The message starts at one line and grows to the
existing eight-line limit before scrolling internally; native `field-sizing`
handles this where supported, with a JavaScript measurement fallback.

Contact actions stack at narrow widths: the full-width submit button comes first,
followed by the full-width email hint. From 861px, the email hint sits on the left
and the submit button on the right in one row.

The contact entrance reserves its final layout before revealing the form. On
desktop the introduction starts centred and moves left; on narrow screens it
stays above the form. Reveal when the introduction reaches the viewport, once.
Keyboard navigation and reduced motion expose the form immediately without
moving focus. Without JavaScript, render the ordinary visible contact layout.

- Fixed-navigation height feeds page offsets, anchor margins, and usable viewport
  height. Keep its calculation and breakpoint aligned with
  [Navigation.svelte](../src/components/Navigation.svelte), or anchors land behind it.
- Compact controls retain a 44px minimum height at the default browser font size.
  Error styling must not change field dimensions. Email/message error slots reserve
  localized text so wrapping does not shift the form; retain their `aria-hidden`
  sizing copies and separate live messages.
- Preserve the ordinary rounded-corner fallback for `corner-shape: squircle`.
- Focus must expose pending reveals and keep the fading contact shortcut visible.
  Reduced motion disables snapping, smooth scrolling, transitions, and field shakes;
  the global transition override must continue to beat scoped component styles.
- Preserve the self-hosted Manrope [SIL Open Font License](../public/fonts/manrope/OFL.txt)
  when redistributing fonts.
