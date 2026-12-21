# Cloudflare Workers deployment

This project uses vinext for Workers. The Next.js development scripts remain available.

1. Use Node 24 and run `npm ci`. Supply the public Clerk and Supabase variables at build time. Set `NEXT_PUBLIC_SITE_URL` to the intended canonical HTTPS origin. It defaults to https://www.ultimaspark.com.
2. Run `npm run typecheck` and `node --test scripts/guest-checkout.test.mjs src/lib/*.test.ts` before `npm run build:vinext`. Stop any local Wrangler preview before rebuilding on Windows.
3. Run `npm run start:vinext` for local testing. Never share the dist directory. Local builds may contain ignored development credentials.
4. Authenticate via `npx wrangler login`. Check the account with `npx wrangler whoami` and preview the upload with `npx wrangler deploy --dry-run -c dist/server/wrangler.json`.
5. For an approved release use `npx wrangler deploy -c dist/server/wrangler.json --keep-vars`. Secrets persist between deployments. Use Workers Settings for runtime secrets. Never commit credential files.
6. Check the homepage, /programme, /courses/ai-mastery, and protected route redirects. Verify signed-in access and certificate download on a Clerk-approved domain. The two Bachs secrets and the webhook endpoint in docs/bachs-checkout.md must be configured before enabling real payments.

Workers use Supabase for durable writes and bundled JSON for fallback reads. The static social preview is the PNG rendered by scripts/academy-preview.tsx. The dashboard uses the authenticated download route to avoid bundling the PDF renderer twice.

Before changing nameservers, compare the full registrar zone with the Cloudflare zone, including mail, Clerk, DKIM and verification records. Keep third-party authentication and mail aliases DNS-only. Check the apex and www custom domains, TLS, canonical URLs and webhook delivery after cutover. Retain the prior zone export for rollback.
