import { admin } from "@/lib/supabase-admin";
import { requireAdmin, deny } from "@/lib/admin-auth";
import { getSettings, SETTING_KEYS } from "@/lib/data";
import { revalidateTag } from "next/cache";
export async function GET(req) {
  if (!(await requireAdmin(req))) return deny();
  const { data } = await admin.from("site_settings").select("key,value");
  const s = Object.fromEntries((data || []).map((r) => [r.key, r.value]));
  const d = await getSettings();
  return Response.json({ settings: Object.fromEntries(SETTING_KEYS.map((k) => [k, s[k] ?? d[k] ?? ""])) });
}
export async function PUT(req) {
  if (!(await requireAdmin(req))) return deny();
  const b = await req.json();
  const rows = SETTING_KEYS.filter((k) => typeof b[k] === "string").map((k) => ({ key: k, value: b[k].slice(0, 300) }));
  const { error } = await admin.from("site_settings").upsert(rows);
  if (error) return Response.json({ error: error.message }, { status: 400 });
  revalidateTag("settings");
  return Response.json({ ok: true });
}
