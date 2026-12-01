"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-client";
import { money } from "@/lib/supabase";
export default function Overview() {
  const [s, setS] = useState(null);
  useEffect(() => { adminFetch("/api/admin/stats").then((r) => r.json()).then(setS); }, []);
  const box = (l, v) => <div className="stat"><small>{l}</small><strong>{v}</strong></div>;
  return (
    <>
      <h2>Overview</h2>
      {!s ? <p className="mut">Loading...</p> : (
        <div className="stats">
          {box("Revenue", money(s.revenue))}{box("Orders", s.orders)}{box("New orders", s.newOrders)}{box("Products", s.products)}{box("Customers", s.users)}
        </div>
      )}
      {s && s.lowStock.length > 0 && (
        <div className="fade" style={{ marginTop: 28 }}>
          <h3>Low stock</h3>
          {s.lowStock.map((x) => <p key={x.id}>{x.name}: <b>{x.stock} left</b></p>)}
        </div>
      )}
    </>
  );
}
