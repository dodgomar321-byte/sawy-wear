import { admin } from "@/lib/supabase-admin";
import { requireAdmin, deny } from "@/lib/admin-auth";
export async function GET(req) {
  if (!(await requireAdmin(req))) return deny();
  const [p, o, u] = await Promise.all([
    admin.from("products").select("id", { count: "exact", head: true }),
    admin.from("orders").select("total,status"),
    admin.from("profiles").select("id", { count: "exact", head: true }),
  ]);
  const { data: low } = await admin.from("products").select("id,name,stock").eq("active", true).eq("is_future", false).lte("stock", 5).order("stock").limit(10);
  const orders = o.data || [];
  return Response.json({
    lowStock: low || [],
    products: p.count || 0,
    users: u.count || 0,
    orders: orders.length,
    newOrders: orders.filter((x) => x.status === "new").length,
    revenue: orders.filter((x) => x.status !== "cancelled").reduce((s, x) => s + Number(x.total || 0), 0),
  });
}
