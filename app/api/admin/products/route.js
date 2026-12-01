import { admin } from "@/lib/supabase-admin";
import { requireAdmin, deny } from "@/lib/admin-auth";
import { revalidateTag } from "next/cache";
const clean = (b) => {
  const arr = (v) => (Array.isArray(v) ? v : String(v || "").split(",")).map((s) => String(s).trim()).filter(Boolean);
  const slug = String(b.slug || b.name || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return {
    slug, name: String(b.name || "").trim(), name_ar: b.name_ar || null, subtitle: b.subtitle || null,
    description: b.description || null, price: Number(b.price), compare_price: b.compare_price ? Number(b.compare_price) : null,
    category: b.category || null, images: arr(b.images), sizes: arr(b.sizes), colors: arr(b.colors),
    stock: parseInt(b.stock || 0, 10), is_best_seller: !!b.is_best_seller, is_future: !!b.is_future,
    release_date: b.release_date || null, active: b.active !== false,
  };
};
export async function GET(req) {
  if (!(await requireAdmin(req))) return deny();
  const id = new URL(req.url).searchParams.get("id");
  if (id) { const { data } = await admin.from("products").select("*").eq("id", id).maybeSingle(); return Response.json({ product: data }); }
  const { data } = await admin.from("products").select("*").order("created_at", { ascending: false });
  return Response.json({ products: data || [] });
}
export async function POST(req) {
  if (!(await requireAdmin(req))) return deny();
  const p = clean(await req.json());
  if (!p.name || !p.slug || !(p.price > 0)) return Response.json({ error: "Name and price are required" }, { status: 400 });
  const { data, error } = await admin.from("products").insert(p).select("id").single();
  if (error) return Response.json({ error: error.message }, { status: 400 });
  revalidateTag("products");
  return Response.json({ id: data.id });
}
export async function PUT(req) {
  if (!(await requireAdmin(req))) return deny();
  const b = await req.json();
  const p = clean(b);
  if (!b.id || !p.name || !(p.price > 0)) return Response.json({ error: "Name and price are required" }, { status: 400 });
  const { error } = await admin.from("products").update(p).eq("id", b.id);
  if (error) return Response.json({ error: error.message }, { status: 400 });
  revalidateTag("products");
  return Response.json({ ok: true });
}
export async function DELETE(req) {
  if (!(await requireAdmin(req))) return deny();
  const id = new URL(req.url).searchParams.get("id");
  const { error } = await admin.from("products").delete().eq("id", id);
  if (error) { // has past orders: hide it instead
    await admin.from("products").update({ active: false }).eq("id", id);
    revalidateTag("products");
    return Response.json({ hidden: true });
  }
  revalidateTag("products");
  return Response.json({ deleted: true });
}
