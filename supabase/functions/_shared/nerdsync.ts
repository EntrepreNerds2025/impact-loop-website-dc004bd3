// v1 server contract. Never import from site client code.
export async function syncToNerdSync(
  url: string | undefined,
  route: string,
  secret: string | undefined,
  event: Record<string, unknown>,
  request: typeof fetch = fetch,
) {
  if (
    !url || !secret || secret.length < 32 ||
    !/^https:\/\/[a-z0-9.-]+\/functions\/v1\/portfolio-intake$/.test(url)
  ) throw Error("integration_config");
  const at = String(Date.now()), body = JSON.stringify(event), enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const bytes = await crypto.subtle.sign("HMAC", key, enc.encode([route, at, body].join("\n")));
  const signature = Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
  const result = await request(url, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(9000),
    headers: { "content-type": "application/json", "x-site": route, "x-time": at, "x-signature": signature },
    body,
  });
  if (!result.ok) throw Error("crm_" + result.status);
  const ack = await result.json() as { accepted?: boolean; id?: string };
  if (!ack.accepted || !ack.id || ack.id !== event.id) throw Error("missing_receipt");
}
