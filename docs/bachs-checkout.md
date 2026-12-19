# Course checkout with Bachs

Guests enter a name and email before opening Bachs. A guest purchase requires the existing Supabase payments table and a working Clerk setup. The temporary owner is `guest:<reference>`. Only a confirmed paid row matching a verified Clerk email can transfer to that account on dashboard load. A deposit shows the remaining balance without opening lessons.

Test in a private browser with a sandbox key. Choose a fee at /courses/ai-mastery, pay, then sign up using the same address. Verify a different address first to check that it receives no access. Repeat with a deposit and confirm that only paying the remaining balance opens lessons. Test a delayed webhook by revisiting the dashboard after settlement. Set NEXT_PUBLIC_SITE_URL to the environment under test.

## 1. Sandbox keys

1. Create a Bachs account and open the sandbox dashboard.
2. Create a secret key that starts with `sk_sandbox_`.
3. Add a webhook endpoint (see below) and copy its signing secret. That secret is not the API key.

Docs: https://docs.bachs.io/ and https://docs.bachs.io/guides/webhooks/overview

## 2. Environment variables

Set these in `.env.local` and in Vercel → Settings → Environment Variables (Preview and Production):

| Name | Value |
| --- | --- |
| `BACHS_SECRET_KEY` | `sk_sandbox_...` while testing, `sk_live_...` when you go live. `BACHS_API_KEY` is accepted as the same value. |
| `BACHS_WEBHOOK_SECRET` | The signing secret from the webhook endpoint |
| `BACHS_API_BASE_URL` | `https://sandbox-api.bachs.io` for sandbox. Use `https://api.bachs.io` for live. If you omit it, a `sk_live_` key uses production and any other key uses the sandbox. |
| `NEXT_PUBLIC_SITE_URL` | The public site URL, used for the success and cancel redirects. Example: `https://www.ultimaspark.com` |

Redeploy after changing Vercel env vars.

## 3. Database

In Supabase → SQL Editor, run:

`supabase/migrations/20261208140000_self_paced_payments.sql`

Then:

`supabase/migrations/20261208150000_learning_type_payments.sql`

The first file adds `payments` and the self-paced course columns. The second adds `learning_type` and `preferred_cohort` on payments, plus `group_enabled` and `one_on_one_enabled` on each course. Group and one-on-one prices already live in `price_group_ngn` and `price_one_on_one_ngn`.

Then:

```bash
npm run seed:courses
```

If the columns are missing, the public pages still read the JSON on each course. Checkout cannot store a payment until this migration has been applied.

## Programme homepage

The homepage sells **AI Implementation & Automation Mastery** (`ai-mastery`).

- **General Cohort** uses this checkout at the naira price on the course (early bird ₦200,000) and cohort `Feb 2027`. A confirmed payment sets `enrollmentTypes` to `cohort`.
- **Self-taught** uses the same checkout once `price_self_paced_ngn` is saved. Until then the button asks on WhatsApp. A confirmed payment sets `enrollmentTypes` to `subscription`.
- Dollar payments for General (US$200), Executive (US$300) and VIP (US$700) also go through Bachs checkout. Instalments stay on WhatsApp and do not open lessons by themselves.

If Supabase already has courses, this new course is still read from `data/courses.json` until you run `npm run seed:courses`.

## 4. Turn on a course

Admin → Subscription videos → open the course → **Public catalogue**:

- Enter that option's price in naira. A saved price shows a pay button as soon as the Bachs key is set.
- Untick **Self-paced**, **Group cohort**, or **One-on-one** to hide that button.
- Save public page

A group cohort also needs at least one cohort name on the course, because the learner picks it before paying. Leave the price blank and that card stays hidden. Do not invent a price in code.

## 5. Webhook

In the Bachs dashboard, add a destination:

`https://www.ultimaspark.com/api/webhooks/bachs`

Subscribe at least to:

- `collection.succeeded` (this grants access)
- `checkout.completed` (treated the same way, because either event can arrive first)
- `collection.failed`
- `checkout.expired`

Bachs signs each delivery with `X-Bachs-Signature-V2`. The app checks HMAC-SHA256 of `{timestamp}.{raw body}` and rejects deliveries older than five minutes. It also loads the checkout from the API and only grants access when that session is `completed` and the amount matches the price stored for that option.

What gets written on the Clerk user:

- Self-paced: `enrollmentTypes[slug] = "subscription"`. Access does not expire.
- Group cohort: `enrollmentTypes[slug] = "cohort"` and `cohortAssignments[slug]` is the cohort they picked. They then appear under Admin → Cohort.
- One-on-one: `enrollmentTypes[slug] = "one_on_one"`. The dashboard shows the same lessons as self-paced and says the coach will schedule sessions. Admin → Payments marks a paid one-on-one row as needing scheduling.

`enrollmentDates[slug]` is the payment time, and the course slug is added to `enrolledCourses`.

## 6. Test in the sandbox

1. Use the sandbox key and sandbox base URL.
2. Sign in as a learner, open a course with an option switched on, and choose **Start now** or **Pay and enrol**. For a group cohort, pick a cohort first.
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

The public refund page is `/refund-policy`. The wording lives in `src/lib/refund-policy.ts` so it can be changed in one place. The current text is a default for Nadinho to review. Each pay card links to that page.
