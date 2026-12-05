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
   shows the same text ([#46, 12 November][november]).
3. Enquiry: name (optional), email and message. The introduction reads
   "Schreib mir, worum es geht. Ich melde mich." with no reply time, and the
   English drops "within a day"
   ([#48](https://github.com/veridynn/dio-motion/issues/48)). The address
   silvo@diomotion.com sits below the form as a mailto link that works without
   the form ([visual system][system]).
4. Sending: there is no confirmation email to the sender. The site shows
   "Angekommen." only once the service has accepted the message. If sending
   fails, it offers the email address and a way back to the form with the
   entries kept ([visual system][system]).
5. Privacy: the form keeps no drafts in the browser
   ([#46, 12 November][november]), the site has no analytics or visitor
   counting ([#43][analytics]), and spam protection works without a captcha
   ([visual system][system]).

## Website implications

- Keep one call to action. Don't add "book now", phone or chat buttons.
- Don't promise a reply time anywhere.
- Keep the mailto address as the fallback that works without the form.
- The delivery route and consent for health details are decided in
  [#11](https://github.com/veridynn/dio-motion/issues/11).

[guideline]: https://github.com/veridynn/dio-motion/issues/46#issuecomment-7139345909
[system]: https://github.com/veridynn/dio-motion/issues/46#issuecomment-7139345909
[november]: https://github.com/veridynn/dio-motion/issues/46#issuecomment-6834588480
[analytics]: https://github.com/veridynn/dio-motion/issues/43#issuecomment-6188644327
