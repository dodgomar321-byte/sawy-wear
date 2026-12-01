import { admin, userFromRequest } from "@/lib/supabase-admin";
import { sendOrderEmail } from "@/lib/mailer";
import { limited, tooMany } from "@/lib/ratelimit";
import { revalidateTag } from "next/cache";
const bad = (m, s = 400) => Response.json({ error: m }, { status: s });
export async function POST(req) {
  if (limited(req, "order", 10, 10 * 60 * 1000)) return tooMany();
  const user = await userFromRequest(req);
  if (!user) return bad("Please login first", 401);
  const b = await req.json();
  const phone = String(b.phone || "").replace(/\D/g, "");
  if (!/^01[0125]\d{8}$/.test(phone)) return bad("Invalid phone number");
  if (!b.first_name || !b.last_name || !b.address || !b.area) return bad("Fill all required fields");
  if (!/^\S+@\S+\.\S+$/.test(String(b.email || ""))) return bad("Invalid email");
  const reqItems = Array.isArray(b.items) ? b.items : [];
  if (!reqItems.length || reqItems.length > 30) return bad("Cart is empty");
  const { data: gov } = await admin.from("governorates").select("*").eq("id", b.governorate_id).maybeSingle();
  if (!gov) return bad("Choose a governorate");
  const ids = [...new Set(reqItems.map((i) => i.id))];
  const { data: prods } = await admin.from("products").select("*").in("id", ids);
  const map = Object.fromEntries((prods || []).map((p) => [p.id, p]));
  const need = {}; let subtotal = 0; const rows = [];
  for (const i of reqItems) {
    const p = map[i.id]; const qty = Number(i.qty);
    if (!p || !p.active || p.is_future) return bad("A product is no longer available");
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) return bad("Invalid quantity");
    if (!(p.sizes || []).includes(i.size)) return bad("Invalid size");
    need[p.id] = (need[p.id] || 0) + qty;
    if (need[p.id] > p.stock) return bad(`Not enough stock for ${p.name}`);
    subtotal += qty * Number(p.price);
    rows.push({ product_id: p.id, name: p.name, size: i.size, color: i.color || null, qty, price: p.price, image: p.images?.[0] || null });
  }
  let discount = 0, code = null;
  if (b.code) {
    const { data: d } = await admin.from("discount_codes").select("*").eq("code", String(b.code).trim().toUpperCase()).eq("active", true).maybeSingle();
    if (!d || (d.expires_at && new Date(d.expires_at) < new Date())) return bad("Invalid discount code");
    discount = Math.round((subtotal * d.percent) / 100); code = d.code;
  }
  const shipping = Number(gov.shipping_cost);
  const total = subtotal - discount + shipping;
  const taken = [];
  const giveBack = () => Promise.all(taken.map(([pid, q]) => admin.rpc("return_stock", { pid, q })));
  for (const [pid, q] of Object.entries(need)) {
    const { data: got } = await admin.rpc("take_stock", { pid, q });
    if (!got) { await giveBack(); return bad(`Not enough stock for ${map[pid].name}`, 409); }
    taken.push([pid, q]);
  }
  const { data: order, error } = await admin.from("orders").insert({
    user_id: user.id, email: b.email, first_name: b.first_name, last_name: b.last_name,
    full_name: `${b.first_name} ${b.last_name}`, phone, governorate_id: gov.id, area: b.area,
    address: b.address, postal_code: b.postal_code || null, notes: b.notes || null,
    subtotal, shipping, discount, total, discount_code: code, payment_method: "cod",
  }).select("id").single();
  if (error) { await giveBack(); return bad("Could not save order", 500); }
  const { error: e2 } = await admin.from("order_items").insert(rows.map((r) => ({ ...r, order_id: order.id })));
  if (e2) { await admin.from("orders").delete().eq("id", order.id); await giveBack(); return bad("Could not save order", 500); }
  revalidateTag("products");
  try { await sendOrderEmail({ ...b, id: order.id, subtotal, shipping, discount, total, phone }, rows, gov.name_en); } catch (e) { console.error("email failed", e.message); }
  return Response.json({ id: order.id });
}
