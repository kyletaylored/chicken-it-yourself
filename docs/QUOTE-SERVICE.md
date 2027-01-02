# Quote service

The site has no server, so quote requests go to a form service that the owner runs, such as a Cloudflare Worker. This page is the contract between the two.

## Turning it on

1. Set `quoteEndpoint` in `src/site.config.ts` to the service's full `https://` address (for example, a FormZero `/api/forms/<id>/submissions` endpoint) and `turnstileSiteKey` to your public Cloudflare Turnstile site key.
2. Push to `main`.

While it is empty, `/build-for-me/` says quotes open soon and its send button is off, and no other page links there. Once it is set, the button works, the designer and plan link to the form, and the home page stops saying "soon".

## What the site sends

`POST` with `Content-Type: application/json`:

```json
{
  "version": 1,
  "id": "0b8f2c1e-6f0e-4d0c-9a53-3f1f0c6f7a11",
  "name": "Sam Example",
  "email": "sam@example.com",
  "phone": "",
  "zip": "00000",
  "timing": "Soon",
  "ground": "Yes",
  "access": "Not sure",
  "notes": "",
  "website": "",
  "_gotcha": "",
  "cf-turnstile-response": "<single-use Turnstile token>",
  "coop": {
    "name": "Garden cottage",
    "link": "https://kyletaylored.github.io/chicken-it-yourself/design/?v=1&m=garden...",
    "shop": "https://kyletaylored.github.io/chicken-it-yourself/shop/?v=1&m=garden...",
    "materials": 2410,
    "details": { "Roof": "Gable, corrugated metal", "Color": "Slate blue" }
  },
  "text": "Coop: Garden cottage\nLink: https://..."
}
```

- `text` is the whole request in plain words, ready to be the body of an email.
- `name`, `email` and `zip` are always filled in. The rest can be empty. `timing` is `Soon`, `In a month or two` or `No rush`; `ground` and `access` are `Yes`, `No` or `Not sure`.
- `shop` opens the same design as a shop packet to print. Leave it out of anything sent to the customer.
- `details` has more lines than shown here, and they can change. Show them, but don't depend on them.
- `id` stays the same if someone tries again. Treat a repeat as a newer copy of the same request.

## What the service answers

- Any 2xx status means the request has arrived. Send it only once the email is sent or the request is saved.
- Anything else, or no answer within 15 seconds, makes the site say it didn't send, keep the answers, and offer to copy them. The body of the answer is never read.

## What the service must do

- **Allow the site to call it.** Browsers first send an `OPTIONS` request. Answer it with 204, and send these headers on every answer, errors included:

  ```
  Access-Control-Allow-Origin: https://kyletaylored.github.io
  Access-Control-Allow-Methods: POST, OPTIONS
  Access-Control-Allow-Headers: Content-Type, Accept, CF-Turnstile-Response
  ```

  The origin has no path and no slash at the end. Change it if the site moves to its own domain.

- **Drop spam and verify Turnstile.** People never see `_gotcha` or `website`. If either has anything in it, answer 2xx and throw the request away before storing or emailing. When Turnstile is enabled, validate `cf-turnstile-response` server-side at `https://challenges.cloudflare.com/turnstile/v0/siteverify` and strip the spam-protection fields from the stored submission.
- **Check everything again.** Anyone can post to the address, not just the site. Limit the size of the body and how often one visitor can send, and check the email address before using it as the reply-to.
- **Treat every field as plain text.** Escape it before putting it in an HTML email.
- **Keep the owner's email address and any keys in the service's own settings,** never in this repository.
