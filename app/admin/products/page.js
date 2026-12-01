"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { adminFetch } from "@/lib/admin-client";
import { money } from "@/lib/supabase";
export default function Products() {
  const [list, setList] = useState(null);
  const load = () => adminFetch("/api/admin/products").then((r) => r.json()).then((j) => setList(j.products || []));
  useEffect(() => { load(); }, []);
  async function del(p) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    const r = await adminFetch(`/api/admin/products?id=${p.id}`, { method: "DELETE" });
    const j = await r.json();
    if (j.hidden) alert("This product has past orders, so it was hidden instead of deleted.");
    load();
  }
  return (
    <>
      <div className="row"><h2>Products</h2><Link href="/admin/products/new" className="btn sm">+ Add product</Link></div>
      {!list ? <p className="mut">Loading...</p> : (
        <table className="tbl">
          <thead><tr><th></th><th>Name</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td><div className="mini" style={p.images?.[0] ? { backgroundImage: `url(${p.images[0]})` } : {}} /></td>
                <td>{p.name}<br /><small className="mut">{p.category}</small></td>
                <td>{money(p.price)}</td><td>{p.stock}</td>
                <td>{!p.active ? "Hidden" : p.is_future ? "Future" : p.is_best_seller ? "Best seller" : "Live"}</td>
                <td><Link href={`/admin/products/${p.id}`} className="lnk">Edit</Link> · <a href="#" className="lnk" onClick={(e) => { e.preventDefault(); del(p); }}>Delete</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
