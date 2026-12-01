"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-client";
export default function Codes() {
  const [list, setList] = useState(null), [f, setF] = useState({ code: "", percent: "" }), [msg, setMsg] = useState("");
  const load = () => adminFetch("/api/admin/codes").then((r) => r.json()).then((j) => setList(j.codes || []));
  useEffect(() => { load(); }, []);
  async function add(e) {
    e.preventDefault(); setMsg("");
    const r = await adminFetch("/api/admin/codes", { method: "POST", body: JSON.stringify(f) });
    const j = await r.json(); if (!r.ok) return setMsg(j.error);
    setF({ code: "", percent: "" }); load();
  }
  const toggle = async (c) => { await adminFetch("/api/admin/codes", { method: "PUT", body: JSON.stringify({ code: c.code, active: !c.active }) }); load(); };
  const del = async (c) => { if (confirm(`Delete ${c.code}?`)) { await adminFetch(`/api/admin/codes?code=${c.code}`, { method: "DELETE" }); load(); } };
  return (
    <div className="fade">
      <h2>Discount codes</h2>
      <form onSubmit={add} className="inline">
        <input placeholder="CODE (e.g. SAWY15)" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} required />
        <input type="number" placeholder="% off" value={f.percent} onChange={(e) => setF({ ...f, percent: e.target.value })} required />
        <button className="btn sm">Add</button>
      </form>
      {msg && <p className="err">{msg}</p>}
      {!list ? <p className="mut">Loading...</p> : (
        <table className="tbl"><thead><tr><th>Code</th><th>Discount</th><th>Status</th><th></th></tr></thead>
          <tbody>{list.map((c) => (
            <tr key={c.code}><td><b>{c.code}</b></td><td>{c.percent}%</td><td><span className={`st ${c.active ? "st-delivered" : "st-cancelled"}`}>{c.active ? "active" : "off"}</span></td>
              <td><a href="#" className="lnk" onClick={(e) => { e.preventDefault(); toggle(c); }}>{c.active ? "turn off" : "turn on"}</a> · <a href="#" className="lnk" onClick={(e) => { e.preventDefault(); del(c); }}>delete</a></td></tr>
          ))}</tbody></table>
      )}
    </div>
  );
}
