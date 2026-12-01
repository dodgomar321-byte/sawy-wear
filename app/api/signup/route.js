import { admin } from "@/lib/supabase-admin";
import { limited, tooMany } from "@/lib/ratelimit";
export async function POST(req) {
  if (limited(req, "signup", 6, 3600000)) return tooMany();
  const { name, id, pw } = await req.json();
  const v = String(id || "").trim();
  const phone = v.includes("@") ? null : v.replace(/\D/g, "");
  if (phone !== null && !/^01[0125]\d{8}$/.test(phone)) return Response.json({ error: "Invalid phone" }, { status: 400 });
  if (phone === null && !/^\S+@\S+\.\S+$/.test(v)) return Response.json({ error: "Invalid email" }, { status: 400 });
  if (String(pw || "").length < 6) return Response.json({ error: "Password too short" }, { status: 400 });
  const email = phone ? phone + "@phone.sawywear.app" : v.toLowerCase();
  const { data, error } = await admin.auth.admin.createUser({ email, password: pw, email_confirm: true });
  if (error) return Response.json({ error: /already|registered/i.test(error.message) ? "This email/phone already has an account. Login instead." : error.message }, { status: 400 });
  await admin.from("profiles").insert({ id: data.user.id, full_name: String(name || "").slice(0, 80), phone });
  return Response.json({ ok: true });
}
