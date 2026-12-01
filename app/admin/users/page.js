"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-client";
import { money } from "@/lib/supabase";
export default function Users() {
  const [list, setList] = useState(null), [msg, setMsg] = useState("");
  const load = () => adminFetch("/api/admin/users").then((r) => r.json()).then((j) => setList(j.users || []));
  useEffect(() => { load(); }, []);
  async function toggle(u) {
    if (!confirm(u.is_admin ? `Remove admin from ${u.name || u.email || u.phone}?` : `Make ${u.name || u.email || u.phone} an admin? They will still need the access code.`)) return;
    const r = await adminFetch("/api/admin/users", { method: "PUT", body: JSON.stringify({ id: u.id, is_admin: !u.is_admin }) });
    const j = await r.json(); setMsg(r.ok ? "" : j.error); load();
  }
  async function reset(u) {
    const pw = prompt(`New temporary password for ${u.name || u.email || u.phone} (min 6 characters). Send it to the customer on WhatsApp and ask them to change it in My account.`);
    if (!pw) return;
    const r = await adminFetch("/api/admin/users", { method: "PUT", body: JSON.stringify({ id: u.id, new_password: pw }) });
    const j = await r.json(); setMsg(r.ok ? "Password changed. Send it to the customer." : j.error);
  }
  if (!list) return <p className="mut">Loading...</p>;
  return (
    <div className="fade">
      <h2>Customers <small className="mut">({list.length})</small></h2>
      {msg && <p className="err">{msg}</p>}
      <table className="tbl">
        <thead><tr><th>Name</th><th>Email / phone</th><th>Orders</th><th>Spent</th><th>Joined</th><th>Role</th></tr></thead>
        <tbody>
          {list.map((u) => (
            <tr key={u.id}>
              <td>{u.name || "-"}</td><td>{u.email || u.phone}</td><td>{u.orders}</td><td>{money(u.spent)}</td>
              <td>{new Date(u.created_at).toLocaleDateString()}</td>
              <td>{u.is_admin ? <span className="st st-delivered">admin</span> : "customer"} <a href="#" className="lnk" onClick={(e) => { e.preventDefault(); toggle(u); }}>{u.is_admin ? "remove admin" : "make admin"}</a> <a href="#" className="lnk" onClick={(e) => { e.preventDefault(); reset(u); }}>reset password</a></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
