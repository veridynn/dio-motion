# Customer journey

How a visitor becomes a client, as far as Silvo has confirmed it. Everything
after the enquiry arrives is still open in
[#15](https://github.com/veridynn/dio-motion/issues/15).

## Confirmed

1. Recommendation: someone hears the name, looks it up and checks whether
   what they were told holds ([website guideline, section 1][guideline]).
2. One action, offered twice: "Erstes Gespräch anfragen" in the navigation
   and the form in the last section, `/#kontakt`
   ([website guideline, section 3][guideline]). On mobile the floating button
   is to show the same text ([#46, 12 November][november]).
3. Enquiry: name (optional), email and message. The introduction is to read
   "Schreib mir, worum es geht. Ich melde mich." with no reply time, and the
   English is to drop "within a day"
   ([#48](https://github.com/veridynn/dio-motion/issues/48)). The address
   silvo@diomotion.com is to sit below the form as a mailto link that works
   without the form ([visual system][guideline]).
4. Sending: there is no confirmation email to the sender. The site shows
   "Angekommen." only once the service has accepted the message. If sending
   fails, it offers the email address and a way back to the form with the
   entries kept ([visual system][guideline]).
5. Privacy: the form is to keep no drafts in the browser
   ([#46, 12 November][november]). The site has no analytics or visitor
   counting ([#43][analytics]), and spam protection works without a captcha
   ([visual system][guideline]).

## Not on `dev` yet

These requirements are confirmed, but the current site and guides still
follow the earlier state:

- The form saves drafts in `localStorage`, as [contact](../contact.md) and
  [architecture](../architecture.md) describe. Removing them belongs to
  [#46](https://github.com/veridynn/dio-motion/issues/46) and
  [#11](https://github.com/veridynn/dio-motion/issues/11).
- `contactLead` in [i18n.ts](../../src/lib/i18n.ts) still promises a reply
  within a day. The new wording belongs to #46 and #48.
- The mobile button text and the address below the form belong to #46.
- How enquiries are delivered, and how visitors consent to health details, is
  still open in #11.

## Website implications

- Keep one call to action. Don't add "book now", phone or chat buttons.
- Don't promise a reply time anywhere.
- Keep the mailto address as the fallback that works without the form.

[guideline]: https://github.com/veridynn/dio-motion/issues/46#issuecomment-7139345909
[november]: https://github.com/veridynn/dio-motion/issues/46#issuecomment-6834588480
[analytics]: https://github.com/veridynn/dio-motion/issues/43#issuecomment-6188644327
