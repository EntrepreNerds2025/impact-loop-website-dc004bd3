import type { Job } from "./intake.ts";
export async function deliver({ body: b, id, job }: Job) {
  const key = Deno.env.get("RESEND_API_KEY"), from = Deno.env.get("LEAD_EMAIL_FROM");
  if (!key || !from || !/@([a-z0-9-]+\.)*impactloop\.ca>?$/i.test(from)) throw Error("email_config");
  const owner = Deno.env.get("INQUIRY_OWNER_EMAIL") || "rovonnrussell@gmail.com", internal = job === "owner";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      "Idempotency-Key": "impact-" + job + "-" + id,
    },
    body: JSON.stringify({
      from,
      to: [internal ? owner : b.email],
      reply_to: internal ? b.email : Deno.env.get("INQUIRY_REPLY_TO") || owner,
      subject: (internal ? "New Impact Loop inquiry" : "Thank you for contacting Impact Loop") + " · " +
        id.slice(0, 8),
      text: internal
        ? [b.name, b.email, b.fields.company, b.fields.service, b.fields.message, id].join("\n\n")
        : "Thank you for contacting Impact Loop.\n\nWe’ve received your request. I’ll review it and follow up about next steps. You can reply here with any other details you’d like me to consider.\n\nRovonn Russell\nImpact Loop",
    }),
  });
  if (!res.ok) throw Error("mail_" + res.status);
  if (!(await res.json()).id) throw Error("missing_receipt");
}
