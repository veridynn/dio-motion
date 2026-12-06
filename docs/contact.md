# Contact

## Configuration

[.env.example](../.env.example) is a maintained copyable template. Set
`PUBLIC_FORM_TAXI_FORM_CODE` in `.env` to the form code from the Form.taxi
endpoint (`https://form.taxi/s/FORM_CODE`). Use only the code, not the full URL.
The code is embedded in the built site and public; private credentials must not
use `PUBLIC_` variables. Restart development or rebuild after changes.

Use a separate form and test recipient for previews. In the Form.taxi panel,
activate the recipient, enable the server-side spam filter, and configure the
honeypot field `_gotcha`. Domain restrictions are supplementary: Form.taxi skips
them when the originating hostname is unavailable. No CAPTCHA is used.
Confirm the recipient before testing real delivery. Use synthetic data and block
external submissions in automated and browser tests. Before configuring hosted
variables, read [hosting](deployment.md#hosting).

The owner must complete the provider's DPA and approve the privacy text and final
account settings before launch. Free includes 40 submissions per month; above the
quota, messages are stored but their contents require an upgrade to access.
Confirm expected volume and quota handling before launch. See the provider's
[spam settings](https://docs.form.taxi/de/spam-protection),
[privacy information](https://docs.form.taxi/de/privacy), and
[plans](https://form.taxi/de/plans).

## Submission contract

[ContactForm.svelte](../src/components/ContactForm.svelte) submits directly from
the browser using the schemas and delivery helpers in
[contact.ts](../src/lib/contact.ts). Missing or invalid codes disable delivery:
a preview build then shows the success message without sending anything (or the
failure message with `?form=error`), and a production build shows the failure
message with the email address.

Keep native field limits aligned with schema limits. Validate before submission,
then send `FormData` with `Accept: application/json`. Only HTTP 200 with the JSON
boolean `success: true` confirms provider acceptance; it does not prove inbox
delivery. The section then shows the result alone (see
[design](design.md#motion)). Failed attempts keep the entered text for retry. No provider or spam script
loads before submission. See [JavaScript submissions](https://docs.form.taxi/de/javascript)
and [functional fields](https://docs.form.taxi/de/functional-fields).

The form keeps name, email and message in memory only: they survive a language
change, are cleared after confirmed success, and are gone after a reload. Nothing
is written to browser storage. On load the form removes the
`dio-motion.contact-draft` entry that earlier versions wrote; blocked storage
access must not prevent using the form.
