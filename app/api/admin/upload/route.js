import { admin } from "@/lib/supabase-admin";
import { requireAdmin, deny } from "@/lib/admin-auth";
export async function POST(req) {
  if (!(await requireAdmin(req))) return deny();
  const form = await req.formData();
  const file = form.get("file");
  if (!file || !file.type?.startsWith("image/")) return Response.json({ error: "Choose an image" }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return Response.json({ error: "Image over 5MB" }, { status: 400 });
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await admin.storage.from("products").upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type });
  if (error) return Response.json({ error: error.message }, { status: 400 });
  const { data } = admin.storage.from("products").getPublicUrl(path);
  return Response.json({ url: data.publicUrl });
}
