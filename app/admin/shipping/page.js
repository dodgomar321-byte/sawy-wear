"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-client";
export default function Shipping() {
  const [list, setList] = useState(null), [saved, setSaved] = useState("");
  useEffect(() => { adminFetch("/api/admin/shipping").then((r) => r.json()).then((j) => setList(j.governorates || [])); }, []);
  const edit = (id, k, v) => setList((l) => l.map((g) => (g.id === id ? { ...g, [k]: v } : g)));
  async function save(g) {
    await adminFetch("/api/admin/shipping", { method: "PUT", body: JSON.stringify({ id: g.id, shipping_cost: g.shipping_cost, delivery_days: g.delivery_days }) });
    setSaved(g.name_en); setTimeout(() => setSaved(""), 1500);
  }
  if (!list) return <p className="mut">Loading...</p>;
  return (
    <div className="fade">
      <h2>Shipping prices {saved && <small className="ok">saved {saved}</small>}</h2>
      <p className="mut">Change the price or delivery days, then click away to save.</p>
      <table className="tbl"><thead><tr><th>Governorate</th><th>Price (EGP)</th><th>Delivery days</th></tr></thead>
        <tbody>{list.map((g) => (
          <tr key={g.id}><td>{g.name_en} <small className="mut">{g.name_ar}</small></td>
            <td><input className="sm" type="number" value={g.shipping_cost} onChange={(e) => edit(g.id, "shipping_cost", e.target.value)} onBlur={() => save(g)} /></td>
            <td><input className="sm" value={g.delivery_days || ""} onChange={(e) => edit(g.id, "delivery_days", e.target.value)} onBlur={() => save(g)} /></td></tr>
        ))}</tbody></table>
    </div>
  );
}
