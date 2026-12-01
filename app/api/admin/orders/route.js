import { admin } from "@/lib/supabase-admin";
import { requireAdmin, deny } from "@/lib/admin-auth";
const STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"];
export async function GET(req) {
  if (!(await requireAdmin(req))) return deny();
  const { data: orders } = await admin.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(300);
  const { data: govs } = await admin.from("governorates").select("id,name_en");
  const g = Object.fromEntries((govs || []).map((x) => [x.id, x.name_en]));
  return Response.json({ orders: (orders || []).map((o) => ({ ...o, governorate: g[o.governorate_id] || "" })) });
}
export async function PUT(req) {
  if (!(await requireAdmin(req))) return deny();
  const { id, status } = await req.json();
  if (!STATUSES.includes(status)) return Response.json({ error: "Bad status" }, { status: 400 });
  const { error } = await admin.from("orders").update({ status, payment_status: status === "delivered" ? "paid" : "pending" }).eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json({ ok: true });
}
