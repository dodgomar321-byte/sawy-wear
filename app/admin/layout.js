"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { sb } from "@/lib/supabase-browser";
import { adminFetch } from "@/lib/admin-client";
export default function AdminLayout({ children }) {
  const router = useRouter();
  const [state, setState] = useState("loading"); // loading | lock | open
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  async function verify() {
    const { data } = await sb.auth.getSession();
    if (!data.session) return router.replace("/login?next=/admin");
    const r = await adminFetch("/api/admin/check", { method: "POST" });
    if (r.ok) setState("open"); else setState("lock");
    return r.ok;
  }
  useEffect(() => { verify(); }, []);
  async function unlock(e) {
    e.preventDefault(); setErr("");
    sessionStorage.setItem("sawy-admin-code", code);
    const ok = await verify();
    if (!ok) { sessionStorage.removeItem("sawy-admin-code"); setErr("Wrong code, or this account is not an admin."); }
  }
  if (state === "loading") return null;
  if (state === "lock")
    return (
      <section className="sec narrow">
        <h2>Admin</h2>
        <form onSubmit={unlock} className="form">
          <input type="password" placeholder="Admin access code" value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
          {err && <p className="err">{err}</p>}
          <button className="btn">Unlock</button>
        </form>
      </section>
    );
  return (
    <div className="adm">
      <aside>
        <Link href="/admin">Overview</Link>
        <Link href="/admin/products">Products</Link>
        <Link href="/admin/orders">Orders</Link>
        <Link href="/admin/users">Customers</Link>
        <Link href="/admin/codes">Discount codes</Link>
        <Link href="/admin/shipping">Shipping</Link>
        <Link href="/admin/settings">Site texts</Link>
        <a href="#" onClick={(e) => { e.preventDefault(); sessionStorage.removeItem("sawy-admin-code"); setState("lock"); }}>Lock</a>
      </aside>
      <div className="adm-main">{children}</div>
    </div>
  );
}
