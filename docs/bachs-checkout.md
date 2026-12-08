# Self-paced checkout with Bachs

Learners can buy a self-paced course and get access as soon as Bachs confirms the payment. Live classes still use WhatsApp. Bachs is not Paystack.

The site builds and runs with no Bachs keys. **Start now** stays hidden until `BACHS_SECRET_KEY` is set and the course has self-paced turned on with a price.

## 1. Sandbox keys

1. Create a Bachs account and open the sandbox dashboard.
2. Create a secret key that starts with `sk_sandbox_`.
3. Add a webhook endpoint (see below) and copy its signing secret. That secret is not the API key.

Docs: https://docs.bachs.io/ and https://docs.bachs.io/guides/webhooks/overview

## 2. Environment variables

Set these in `.env.local` and in Vercel → Settings → Environment Variables (Preview and Production):

| Name | Value |
| --- | --- |
| `BACHS_SECRET_KEY` | `sk_sandbox_...` while testing, `sk_live_...` when you go live |
| `BACHS_WEBHOOK_SECRET` | The signing secret from the webhook endpoint |
| `BACHS_API_BASE_URL` | `https://sandbox-api.bachs.io` for sandbox. Use `https://api.bachs.io` for live. If you omit it, a `sk_live_` key uses production and any other key uses the sandbox. |
| `NEXT_PUBLIC_SITE_URL` | The public site URL, used for the success and cancel redirects. Example: `https://www.ultimaspark.com` |

Redeploy after changing Vercel env vars.

## 3. Database

In Supabase → SQL Editor, run:

`supabase/migrations/20261208140000_self_paced_payments.sql`

That adds `payments` and the course columns `self_paced_enabled` and `price_self_paced_ngn`.

Then:

```bash
npm run seed:courses
```

If the columns are missing, the public pages still read the JSON on each course. Checkout cannot store a payment until this migration has been applied.

## 4. Turn on a course

Admin → Subscription videos → open the course → **Public catalogue**:

- Tick **Self-paced checkout (Start now)**
- Enter the self-paced price in naira
- Save public page

Leave the price blank and the button stays hidden. Do not invent a price in code.

## 5. Webhook

In the Bachs dashboard, add a destination:

`https://www.ultimaspark.com/api/webhooks/bachs`

Subscribe at least to:

- `collection.succeeded` (this grants access)
- `checkout.completed` (treated the same way, because either event can arrive first)
- `collection.failed`
- `checkout.expired`

Bachs signs each delivery with `X-Bachs-Signature-V2`. The app checks HMAC-SHA256 of `{timestamp}.{raw body}` and rejects deliveries older than five minutes. It also loads the checkout from the API and only grants access when that session is `completed` and the amount is the naira amount stored on the payment.

Access is permanent. The course slug is added to Clerk `publicMetadata.enrolledCourses`, with `enrollmentTypes[slug] = "subscription"` and `enrollmentDates[slug]` set to the payment time.

## 6. Test in the sandbox

1. Use the sandbox key and sandbox base URL.
2. Sign in as a learner, open a course with self-paced enabled, and choose **Start now**.
3. Pay with a sandbox card or bank transfer.
4. Bachs sends the learner to `/checkout/success?checkout_id=...`. That page waits until the payment row is `paid`, then opens the dashboard.
5. Admin → Payments lists the row.

A local machine cannot receive the webhook unless you forward it (Bachs CLI: `bachs listen --forward-to localhost:3000/api/webhooks/bachs`). The success page also asks Bachs whether the checkout is completed, so a forwarded webhook is not the only way a sandbox payment can finish.

## 7. Go live

1. Swap `BACHS_SECRET_KEY` to `sk_live_...`.
2. Set `BACHS_API_BASE_URL` to `https://api.bachs.io`.
3. Create a live webhook endpoint with the same path and put its signing secret in `BACHS_WEBHOOK_SECRET`.
4. Redeploy.

## Refunds

The course page shows a refund-policy placeholder. Replace that text with the real rules before taking payments. The placeholder is in the self-paced card on the course page.
