import { timingSafeEqual } from "crypto";
import { admin, userFromRequest } from "./supabase-admin";
import { limited, count } from "./ratelimit";
// Returns the user if: logged in + is_admin in DB + correct access code header.
// 10 wrong codes in 10 minutes from one visitor locks the admin for that visitor for 10 minutes.
export async function requireAdmin(req) {
  if (limited(req, "admin", 120, 60 * 1000)) return null;
  if (count(req, "admin-bad", 10 * 60 * 1000) >= 10) return null;
  const user = await userFromRequest(req);
  if (!user) return null;
  const expected = process.env.ADMIN_ACCESS_CODE || "";
  const given = req.headers.get("x-admin-code") || "";
  const good = expected && expected.length === given.length && timingSafeEqual(Buffer.from(expected), Buffer.from(given));
  if (!good) { limited(req, "admin-bad", 999, 10 * 60 * 1000); return null; }
  const { data } = await admin.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
  return data?.is_admin ? user : null;
}
export const deny = () => Response.json({ error: "Not allowed" }, { status: 403 });
