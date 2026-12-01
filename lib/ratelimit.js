// Simple per-visitor limiter kept in server memory. It slows down abuse on each running server copy.
// For a strict global limit use Vercel Firewall rate limiting or Upstash Redis (see notes).
const hits = new Map();
export function limited(req, name, max, windowMs) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  const key = name + ":" + ip, now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(key, arr);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > windowMs) hits.delete(k);
  return arr.length > max;
}
export const tooMany = () => Response.json({ error: "Too many tries. Wait a few minutes and try again." }, { status: 429 });
export function count(req, name, windowMs) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  return (hits.get(name + ":" + ip) || []).filter((t) => Date.now() - t < windowMs).length;
}
