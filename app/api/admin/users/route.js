import { admin } from "@/lib/supabase-admin";
import { requireAdmin, deny } from "@/lib/admin-auth";
export async function GET(req) {
  if (!(await requireAdmin(req))) return deny();
  const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 500 });
  const { data: profs } = await admin.from("profiles").select("*");
  const { data: ords } = await admin.from("orders").select("user_id,total");
  const pm = Object.fromEntries((profs || []).map((p) => [p.id, p]));
  const stats = {};
  (ords || []).forEach((o) => { const s = (stats[o.user_id] ||= { n: 0, sum: 0 }); s.n++; s.sum += Number(o.total || 0); });
  const users = (list?.users || []).map((u) => ({
    id: u.id, email: u.email?.endsWith("@phone.sawywear.app") ? null : u.email, phone: pm[u.id]?.phone || (u.email?.endsWith("@phone.sawywear.app") ? u.email.split("@")[0] : null),
    name: pm[u.id]?.full_name || "", is_admin: !!pm[u.id]?.is_admin, created_at: u.created_at, orders: stats[u.id]?.n || 0, spent: stats[u.id]?.sum || 0,
  }));
  return Response.json({ users });
}
export async function PUT(req) {
  const me = await requireAdmin(req);
  if (!me) return deny();
  const { id, is_admin, new_password } = await req.json();
  if (typeof new_password === "string") { // admin sets a temporary password for a customer who forgot theirs
    if (new_password.length < 6) return Response.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    const { data: t } = await admin.from("profiles").select("is_admin").eq("id", id).maybeSingle();
    if (t?.is_admin && id !== me.id) return Response.json({ error: "You can't reset another admin's password here" }, { status: 400 });
    const { error: e2 } = await admin.auth.admin.updateUserById(id, { password: new_password });
    if (e2) return Response.json({ error: e2.message }, { status: 400 });
    return Response.json({ ok: true });
  }
  if (id === me.id) return Response.json({ error: "You can't change your own admin status" }, { status: 400 });
  const { error } = await admin.from("profiles").upsert({ id, is_admin: !!is_admin });
  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json({ ok: true });
}
