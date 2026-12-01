import { admin } from "@/lib/supabase-admin";
import { requireAdmin, deny } from "@/lib/admin-auth";
export async function GET(req) {
  if (!(await requireAdmin(req))) return deny();
  const { data } = await admin.from("governorates").select("*").order("id");
  return Response.json({ governorates: data || [] });
}
export async function PUT(req) {
  if (!(await requireAdmin(req))) return deny();
  const { id, shipping_cost, delivery_days } = await req.json();
  const cost = Number(shipping_cost);
  if (!(cost >= 0)) return Response.json({ error: "Bad price" }, { status: 400 });
  await admin.from("governorates").update({ shipping_cost: cost, delivery_days: String(delivery_days || "1-3") }).eq("id", id);
  return Response.json({ ok: true });
}
