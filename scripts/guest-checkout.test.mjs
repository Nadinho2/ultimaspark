import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Keep network, Clerk and Supabase out of these tests. Exercise the real
// checkout action, Bachs adapter, payment queries and fulfilment decisions.
const rows = [];
const grants = [];
let cookie;
let session;
const mocks = {
  "@clerk/nextjs/server":
    "export const clerkClient = () => { throw Error('unexpected account lookup') }",
  "next/navigation": "export const redirect = url => { throw Error(url) }",
  "next/headers": "export const cookies = () => globalThis.fixture.cookies",
  "@/lib/site": 'export const SITE_URL = "https://academy.example"',
  "@/lib/current-user": "export const sessionUserId = () => null",
  "@/lib/catalogue":
    'export const getPublishedCourses = () => [{slug:"ai-mastery", groupEnabled:true,priceGroupNgn:200000,cohorts:["Feb 2027","Executive"]}]',
  "@/lib/pending-checkout":
    "export const rememberPendingCheckout = () => {throw Error('unexpected fallback')}",
  "@/lib/grant-course-access":
    "export const grantCourseAccess = (...args) => globalThis.fixture.grants.push(args)",
  "@/lib/supabase/service":
    "export const isSupabaseCoursesConfigured = () => true, createSupabaseServiceRoleClient = () => globalThis.fixture",
};
registerHooks({
  resolve(id, context, next) {
    if (Object.hasOwn(mocks, id))
      return {
        shortCircuit: true,
        url: "data:text/javascript," + encodeURIComponent(mocks[id]),
      };
    if (id.startsWith("@/"))
      return {
        shortCircuit: true,
        url: new URL("../src/" + id.slice(2) + ".ts", import.meta.url).href,
      };
    return next(id, context);
  },
});
globalThis.fixture = {
  grants,
  cookies: {
    set(_, value) {
      cookie = value;
    },
  },
  from() {
    let matches = rows.slice(),
      patch;
    return {
      insert(row) {
        rows.push(row);
        matches = [row];
        return this;
      },
      select() {
        return this;
      },
      update(value) {
        patch = value;
        return this;
      },
      eq(k, v) {
        matches = matches.filter((r) => r[k] === v);
        return this;
      },
      neq(k, v) {
        matches = matches.filter((r) => r[k] !== v);
        return this;
      },
      like(k, v) {
        matches = matches.filter((r) => r[k].startsWith(v.slice(0, -1)));
        return this;
      },
      in(k, v) {
        matches = matches.filter((r) => v.includes(r[k]));
        return this;
      },
      single() {
        return { data: matches[0] };
      },
      maybeSingle() {
        return this.single();
      },
      then(resolve) {
        if (patch) matches.forEach((r) => Object.assign(r, patch));
        resolve({ data: matches });
      },
    };
  },
};
process.env.BACHS_SECRET_KEY = "sk_sandbox_test";
globalThis.fetch = async (_, options) => {
  if (options.method === "POST") {
    const body = JSON.parse(options.body);
    assert.deepEqual(body.customer, { name: "Ada", email: "ada@example.com" });
    session = {
      ...body,
      checkout_id: "test-" + rows.length,
      checkout_url: "https://example.com/pay",
      status: "pending",
    };
  }
  return Response.json(session);
};
const { startCourseCheckout } = await import("@/app/actions/checkout");
const { fulfilPayment } = await import("@/lib/fulfil-payment");
const { claimPayments } = await import("@/lib/claim-payments");

for (const portion of ["full", "deposit"])
  test("Guest " + portion, async () => {
    rows.length = grants.length = 0;
    const form = new FormData();
    for (const [key, value] of Object.entries({
      courseSlug: "ai-mastery",
      learningType: "cohort",
      cohort: "Feb 2027",
      currency: "USD",
      portion,
      name: "Ada",
      email: "invalid",
    }))
      form.set(key, value);
    await assert.rejects(startCourseCheckout(form), /checkout_error=email/);
    assert.equal(rows.length, 0);
    form.set("email", " ADA@Example.com ");
    await assert.rejects(startCourseCheckout(form), /example.com\/pay/);
    assert.equal(cookie, rows[0].reference);
    assert.equal(rows[0].amount_ngn, portion === "full" ? 200 : 100);
    const claim = (emailAddress = "ada@example.com", status = "verified") =>
      claimPayments({
        id: "user_1",
        emailAddresses: [{ emailAddress, verification: { status } }],
        publicMetadata: {},
      });
    const event = {
      eventType: "collection.succeeded",
      reference: cookie,
      amount: session.pricing.amount,
      currency: "USD",
    };
    assert.equal(await fulfilPayment(event), "unverified");
    assert.equal((await claim()).payments.length, 0);
    session.status = "completed";
    assert.equal(await fulfilPayment({ ...event, amount: "1" }), "rejected");
    assert.equal(await fulfilPayment(event), "marked");
    assert.equal(await fulfilPayment(event), "already_paid");
    assert.equal((await claim("other@example.com")).payments.length, 0);
    assert.equal((await claim("ada@example.com", "unverified")).payments.length, 0);
    assert.equal(grants.length, 0);
    assert.equal((await claim()).payments.length, 1);
    await claim();
    assert.equal(grants.length, portion === "full" ? 1 : 0);
  });

const { POST } = await import("@/app/api/checkout/programme/route");
function programme(params) {
  return POST(
    new Request("https://academy.example/api/checkout/programme", {
      method: "POST",
      headers: { origin: "https://academy.example", "x-programme-checkout": "1" },
      body: new URLSearchParams(params),
    }),
  );
}
test("Programme requests guest details and rejects invalid plans", async () => {
  const plan = {
    learningType: "cohort",
    currency: "USD",
    cohort: "Feb 2027",
    portion: "full",
  };
  assert.deepEqual(await (await programme(plan)).json(), { detailsRequired: true });
  assert.equal((await programme({ ...plan, cohort: "Unknown" })).status, 400);
});
for (const [learningType, cohort, currency, fee] of [
  ["cohort", "Feb 2027", "NGN", 200000],
  ["cohort", "Feb 2027", "USD", 200],
  ["cohort", "Executive", "USD", 300],
  ["one_on_one", "", "USD", 700],
])
  for (const portion of ["full", "deposit"]) {
    test(["Programme", learningType, cohort, currency, portion].join(" "), async () => {
      const response = await programme({
        learningType,
        cohort,
        currency,
        portion,
        name: "Ada",
        email: "ada@example.com",
      });
      assert.deepEqual(await response.json(), { url: "https://example.com/pay" });
      assert.equal(
        session.pricing.amount,
        (portion === "full" ? fee : fee / 2).toFixed(2),
      );
      assert.equal(session.pricing.currency, currency);
      assert.equal(session.cancel_url, "https://academy.example/programme");
    });
  }
