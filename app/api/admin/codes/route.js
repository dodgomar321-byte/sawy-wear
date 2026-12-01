import { admin } from "@/lib/supabase-admin";
import { requireAdmin, deny } from "@/lib/admin-auth";
export async function GET(req) {
  if (!(await requireAdmin(req))) return deny();
  const { data } = await admin.from("discount_codes").select("*").order("code");
  return Response.json({ codes: data || [] });
}
export async function POST(req) {
  if (!(await requireAdmin(req))) return deny();
  const b = await req.json();
  const code = String(b.code || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const percent = parseInt(b.percent, 10);
  if (!code || !(percent >= 1 && percent <= 90)) return Response.json({ error: "Code and percent (1-90) required" }, { status: 400 });
  const { error } = await admin.from("discount_codes").upsert({ code, percent, active: true, expires_at: b.expires_at || null });
  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json({ ok: true });
}
export async function PUT(req) {
  if (!(await requireAdmin(req))) return deny();
  const { code, active } = await req.json();
  await admin.from("discount_codes").update({ active: !!active }).eq("code", code);
  return Response.json({ ok: true });
}
export async function DELETE(req) {
  if (!(await requireAdmin(req))) return deny();
  await admin.from("discount_codes").delete().eq("code", new URL(req.url).searchParams.get("code"));
  return Response.json({ ok: true });
}
