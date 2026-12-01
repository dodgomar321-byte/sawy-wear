import { requireAdmin, deny } from "@/lib/admin-auth";
export async function POST(req) {
  const u = await requireAdmin(req);
  if (!u) return deny();
  return Response.json({ ok: true });
}
