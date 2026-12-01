import { admin } from "@/lib/supabase-admin";
import { limited, tooMany } from "@/lib/ratelimit";
export async function POST(req) {
  if (limited(req, "discount", 20, 600000)) return tooMany();
  const { code } = await req.json();
  const { data } = await admin.from("discount_codes").select("*").eq("code", String(code || "").trim().toUpperCase()).eq("active", true).maybeSingle();
  if (!data || (data.expires_at && new Date(data.expires_at) < new Date())) return Response.json({ error: "Invalid code" }, { status: 404 });
  return Response.json({ percent: data.percent });
}
