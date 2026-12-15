import { createClient } from "npm:@supabase/supabase-js@2.95.3";
import { corsHeaders } from "npm:@supabase/supabase-js@2.95.3/cors";
import { syncToNerdSync } from "./nerdsync.ts";
import { deliver } from "./inquiry-email.ts";
export interface Inquiry {
  kind: string;
  name: string;
  email: string;
  fields: Record<string, string>;
}
export type Job = {
  id: string;
  job: "receipt" | "owner" | "crm";
  body: Inquiry;
  lease: string;
  created_at: string;
};
const env = (k: string) => Deno.env.get(k);
const db = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});
const json = (data: Record<string, unknown>, status = 200) =>
  Response.json(data, { status, headers: { ...corsHeaders, "Cache-Control": "no-store" } });
const hash = async (s: string) =>
  Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
export async function drain(id: string | null) {
  const { data, error } = await db.rpc("lease_inquiries", { p_id: id });
  if (error) throw Error("lease");
  await Promise.all((data as Job[]).map(async (j) => {
    let failure: string | null = null;
    try {
      if (j.job !== "crm" && env("INQUIRY_MAIL_ENABLED") !== "true") throw Error("email_config");
      if (j.job === "crm") {
        await syncToNerdSync(env("NERDSYNC_URL"), "impact", env("NERDSYNC_SECRET"), {
          ...j.body,
          id: j.id,
          ref: j.id,
          at: j.created_at,
        });
      } else await deliver(j);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      failure =
        /^(suppressed|email_config|integration_config|crm_\d{3}|mail_\d{3}|missing_receipt)$/.test(msg)
          ? msg
          : "delivery_unconfirmed";
      console.error("inquiry pending", j.id, j.job, failure);
    }
    const done = await db.rpc("finish_inquiry", {
      p_id: j.id,
      p_job: j.job,
      p_lease: j.lease,
      p_error: failure,
    });
    if (done.error) console.error("receipt persistence failed", j.id, j.job);
  }));
}
export async function retry(req: Request) {
  const secret = env("INQUIRY_WORKER_KEY");
  if (
    req.method !== "POST" || !secret || secret.length < 32 ||
    req.headers.get("authorization") !== "Bearer " + secret
  ) return new Response(null, { status: 403 });
  await drain(null);
  return json({ processed: true });
}
export function intake(parse: (body: Record<string, unknown>) => Inquiry) {
  return async (req: Request) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
    if (req.method !== "POST") return json({ error: "POST required" }, 405);
    if (
      !req.headers.get("content-type")?.startsWith("application/json") ||
      Number(req.headers.get("content-length")) > 40000
    ) return json({ error: "Invalid request" }, 400);
    let id: string, body: Inquiry;
    try {
      const stream = req.body?.getReader();
      if (!stream) throw Error();
      const bytes = new Uint8Array(40000);
      let used = 0;
      for (;;) {
        const { value, done } = await stream.read();
        if (done) break;
        if (used + value.byteLength > bytes.length) {
          await stream.cancel();
          return json({ error: "Request too large." }, 413);
        }
        bytes.set(value, used);
        used += value.length;
      }
      const raw = JSON.parse(new TextDecoder().decode(bytes.subarray(0, used)));
      id = raw.request_id ?? crypto.randomUUID();
      if (
        typeof id !== "string" || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id) ||
        raw.company_fax
      ) throw Error();
      body = parse(raw);
      if (
        !body.name || body.name.length > 260 || body.email.length > 254 ||
        !/^[^\s,;@<>]+@[^\s,;@<>]+\.[^\s,;@<>]+$/.test(body.email) ||
        JSON.stringify(body).includes("\\u0000") || Object.values(body.fields).some((s) => s.length > 7000)
      ) throw Error();
    } catch {
      return json({ error: "Please check required fields." }, 400);
    }
    try {
      const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] ||
        "unknown";
      const { data, error } = await db.rpc("accept_inquiry", {
        p_id: id,
        p_body: body,
        p_ip: await hash((env("INQUIRY_WORKER_KEY") || "") + ip),
      });
      if (error?.code === "P0429") return json({ error: "Please retry later." }, 429);
      if (error || data !== true) return json({ error: "Could not confirm storage." }, 503);
    } catch {
      return json({ error: "Storage unavailable." }, 503);
    }
    // Receipt confirms the durable transaction only. A lost worker is recovered by the independent scheduler.
    const task = drain(id).catch(() => console.error("inquiry awaiting retry", id));
    const runtime = (globalThis as { EdgeRuntime?: { waitUntil: (p: Promise<void>) => void } }).EdgeRuntime;
    if (runtime) runtime.waitUntil(task);
    else await task;
    return json({ success: true, saved: true, receipt: id }, 202);
  };
}
