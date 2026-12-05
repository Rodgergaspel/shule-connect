// Daro School Online server: one Supabase Edge Function that holds the secret keys.
// Routes (all under https://<project>.supabase.co/functions/v1/api):
//   POST /sms                    send SMS through Africa's Talking (school staff only)
//   POST /hooks/send-sms         Supabase Auth "Send SMS" hook: sign-in codes by Africa's Talking
//   POST /pay/mpesa              M-Pesa STK push (Safaricom Daraja)
//   POST /pay/mpesa/callback     Safaricom calls this when the customer has paid
//   GET  /pay/status/:id         the app checks whether a payment went through
//   POST /video/token            Jitsi as a Service (8x8) token for live classes
// Secrets are set by .github/workflows/supabase.yml from the GitHub repository secrets.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";
import { importPKCS8, SignJWT } from "https://esm.sh/jose@5.9.6";

const env = (k: string, d = "") => Deno.env.get(k) ?? d;
const SUPABASE_URL = env("SUPABASE_URL");
const admin = createClient(SUPABASE_URL, env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, content-type, apikey, x-client-info",
  "access-control-allow-methods": "GET, POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json" } });
const fail = (error: string, status = 400) => json({ error }, status);

type Who = { id: string; role: string | null; school_id: number | null; approved: boolean; full_name: string | null };
async function who(req: Request): Promise<Who | null> {
  const t = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!t) return null;
  const { data, error } = await admin.auth.getUser(t);
  if (error || !data.user) return null;
  const { data: p } = await admin.from("profiles").select("id,role,school_id,approved,full_name").eq("id", data.user.id).maybeSingle();
  return (p as Who) ?? { id: data.user.id, role: null, school_id: null, approved: false, full_name: null };
}

const kePhone = (p: string) => {
  let d = String(p).replace(/[^\d]/g, "");
  if (d.startsWith("0")) d = "254" + d.slice(1);
  if (d.length === 9) d = "254" + d;
  return d;
};

/* ---------- SMS: Africa's Talking ---------- */
async function sendSms(to: string[], message: string) {
  const user = env("AT_USERNAME");
  const key = env("AT_API_KEY");
  if (!user || !key) throw new Error("SMS is not set up yet (AT_USERNAME / AT_API_KEY)");
  const host = user === "sandbox" ? "api.sandbox.africastalking.com" : "api.africastalking.com";
  const form = new URLSearchParams({ username: user, to: to.map((p) => "+" + kePhone(p)).join(","), message });
  if (env("AT_SENDER_ID")) form.set("from", env("AT_SENDER_ID"));
  const r = await fetch(`https://${host}/version1/messaging`, {
    method: "POST",
    headers: { apiKey: key, accept: "application/json", "content-type": "application/x-www-form-urlencoded" },
    body: form,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("SMS failed: " + JSON.stringify(j).slice(0, 200));
  const list = j?.SMSMessageData?.Recipients ?? [];
  return { sent: list.filter((x: { status: string }) => x.status === "Success").length, total: to.length };
}

/* ---------- M-Pesa: Safaricom Daraja ---------- */
const darajaBase = () => (env("MPESA_ENV", "sandbox") === "production" ? "https://api.safaricom.co.ke" : "https://sandbox.safaricom.co.ke");
async function darajaToken() {
  const auth = btoa(env("MPESA_CONSUMER_KEY") + ":" + env("MPESA_CONSUMER_SECRET"));
  const r = await fetch(darajaBase() + "/oauth/v1/generate?grant_type=client_credentials", { headers: { authorization: "Basic " + auth } });
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) throw new Error("M-Pesa sign-in failed. Check MPESA_CONSUMER_KEY and MPESA_CONSUMER_SECRET.");
  return j.access_token as string;
}
function nairobiStamp() {
  const d = new Date(Date.now() + 3 * 3600 * 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}`;
}

/* ---------- live video token: Jitsi as a Service ---------- */
async function jaasToken(room: string, name: string, moderator: boolean, uid: string) {
  const appId = env("JAAS_APP_ID"), kid = env("JAAS_KEY_ID"), pem = env("JAAS_PRIVATE_KEY").replace(/\\n/g, "\n");
  if (!appId || !kid || !pem) throw new Error("Live video is not set up yet");
  const key = await importPKCS8(pem, "RS256");
  const now = Math.floor(Date.now() / 1000);
  return await new SignJWT({
    aud: "jitsi", iss: "chat", sub: appId, room: "*",
    context: {
      user: { id: uid, name, moderator: moderator ? "true" : "false" },
      features: { livestreaming: "false", recording: "false", transcription: "false", "outbound-call": "false" },
    },
  }).setProtectedHeader({ alg: "RS256", kid, typ: "JWT" }).setIssuedAt(now).setNotBefore(now - 10).setExpirationTime(now + 3 * 3600).sign(key);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const url = new URL(req.url);
  const path = url.pathname.replace(/^.*?\/api(?=\/|$)/, "") || "/";
  try {
    /* Supabase Auth sends sign-in codes through here */
    if (path === "/hooks/send-sms" && req.method === "POST") {
      const raw = await req.text();
      const secret = env("SEND_SMS_HOOK_SECRET").replace(/^v1,whsec_/, "");
      const body = new Webhook(secret).verify(raw, Object.fromEntries(req.headers)) as { user: { phone: string }; sms: { otp: string } };
      await sendSms([body.user.phone], `Your Daro School Online code is ${body.sms.otp}. It expires in 10 minutes. Do not share it.`);
      return json({});
    }

    /* Safaricom confirms a payment */
    if (path === "/pay/mpesa/callback" && req.method === "POST") {
      if (url.searchParams.get("t") !== env("MPESA_CALLBACK_TOKEN")) return fail("forbidden", 403);
      const b = await req.json();
      const cb = b?.Body?.stkCallback;
      if (cb?.CheckoutRequestID) {
        const items: { Name: string; Value: unknown }[] = cb.CallbackMetadata?.Item ?? [];
        const receipt = items.find((i) => i.Name === "MpesaReceiptNumber")?.Value as string | undefined;
        await admin.from("payments").update({
          status: cb.ResultCode === 0 ? "paid" : "failed", receipt: receipt ?? null, raw: b, updated_at: new Date().toISOString(),
        }).eq("checkout_id", cb.CheckoutRequestID);
      }
      return json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    const me = await who(req);
    if (!me) return fail("Please sign in again", 401);

    if (path === "/sms" && req.method === "POST") {
      if (!me.approved || !["admin", "classteacher", "teacher", "staff", "driver"].includes(me.role || "")) return fail("Only approved school staff can send SMS", 403);
      const { to, message } = await req.json();
      if (!Array.isArray(to) || !to.length || !message) return fail("Add who to send to and the message");
      if (to.length > 1000) return fail("Send to at most 1,000 numbers at a time");
      return json(await sendSms(to, String(message).slice(0, 459)));
    }

    if (path === "/pay/mpesa" && req.method === "POST") {
      const o = await req.json();
      if (o.purpose === "fees") return fail("School fees go straight to the school: M-Pesa › Lipa na M-Pesa › Paybill, using the school’s Paybill and your child’s admission number.");
      const amount = Math.round(Number(o.amount));
      if (!(amount >= 1 && amount <= 150000)) return fail("Amount must be between KSh 1 and KSh 150,000");
      if (!env("MPESA_SHORTCODE") || !env("MPESA_PASSKEY")) return fail("M-Pesa is not set up yet");
      const phone = kePhone(o.phone);
      if (!/^2547\d{8}$|^2541\d{8}$/.test(phone)) return fail("Enter a Safaricom number, e.g. 0712 345 678");
      const ts = nairobiStamp(), sc = env("MPESA_SHORTCODE");
      const till = env("MPESA_TYPE", "paybill") === "till";
      const r = await fetch(darajaBase() + "/mpesa/stkpush/v1/processrequest", {
        method: "POST",
        headers: { authorization: "Bearer " + (await darajaToken()), "content-type": "application/json" },
        body: JSON.stringify({
          BusinessShortCode: sc,
          Password: btoa(sc + env("MPESA_PASSKEY") + ts),
          Timestamp: ts,
          TransactionType: till ? "CustomerBuyGoodsOnline" : "CustomerPayBillOnline",
          Amount: amount,
          PartyA: phone,
          PartyB: env("MPESA_PARTYB") || sc,
          PhoneNumber: phone,
          CallBackURL: `${SUPABASE_URL}/functions/v1/api/pay/mpesa/callback?t=${encodeURIComponent(env("MPESA_CALLBACK_TOKEN"))}`,
          AccountReference: String(o.purpose || "DaroSchool").replace(/[^\w]/g, "").slice(0, 12) || "DaroSchool",
          TransactionDesc: String(o.ref || "Daro School Online").slice(0, 13),
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!j.CheckoutRequestID) return fail(j.errorMessage || j.CustomerMessage || "M-Pesa did not accept the request", 502);
      const { data, error } = await admin.from("payments").insert({
        user_id: me.id, method: "mpesa", phone, amount, purpose: o.purpose, ref: o.ref, school_id: o.school ?? null,
        teacher: o.teacher ?? null, checkout_id: j.CheckoutRequestID,
      }).select("id").single();
      if (error) throw error;
      return json({ id: data.id });
    }

    const st = path.match(/^\/pay\/status\/([0-9a-f-]{36})$/);
    if (st && req.method === "GET") {
      const { data } = await admin.from("payments").select("status,receipt,user_id").eq("id", st[1]).maybeSingle();
      if (!data || data.user_id !== me.id) return fail("Payment not found", 404);
      return json({ status: data.status, receipt: data.receipt });
    }

    if (path === "/pay/momo") return fail("MTN MoMo is not available yet", 501);

    if (path === "/video/token" && req.method === "POST") {
      const { room, name, moderator } = await req.json();
      const canTeach = me.approved && ["teacher", "classteacher", "freelance", "admin"].includes(me.role || "");
      return json({ token: await jaasToken(String(room), String(name || me.full_name || "Guest"), !!moderator && canTeach, me.id) });
    }

    return fail("Not found", 404);
  } catch (e) {
    console.error(e);
    return fail((e as Error).message || "Server error", 500);
  }
});
