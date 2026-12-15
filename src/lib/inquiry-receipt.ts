// Preserve the retry key, never form contents. Also works when browser storage is disabled.
let last = { digest: "", id: "" };
const key = "site.inquiry.v1";
export async function inquiryReceipt(body: Record<string, unknown>) {
  const bytes = new TextEncoder().encode(JSON.stringify(body));
  const digest = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))).join("-");
  try {
    const item = JSON.parse(sessionStorage.getItem(key) || "null");
    if (item?.digest === digest && typeof item.id === "string") last = item;
  } catch { /* in-memory fallback */ }
  if (digest !== last.digest) last = { digest, id: crypto.randomUUID() };
  try {
    sessionStorage.setItem(key, JSON.stringify(last));
  } catch { /* in-memory fallback */ }
  return last.id;
}
export function clearReceipt() {
  last = { digest: "", id: "" };
  try {
    sessionStorage.removeItem(key);
  } catch { /* storage unavailable */ }
}
