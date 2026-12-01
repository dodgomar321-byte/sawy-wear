"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-client";
import { money } from "@/lib/supabase";
const ST = ["new", "confirmed", "shipped", "delivered", "cancelled"];
export default function Orders() {
  const [list, setList] = useState(null), [open, setOpen] = useState(null), [flt, setFlt] = useState("all");
  const load = () => adminFetch("/api/admin/orders").then((r) => r.json()).then((j) => setList(j.orders || []));
  useEffect(() => { load(); }, []);
  async function setStatus(id, status) {
    setList((l) => l.map((o) => (o.id === id ? { ...o, status } : o)));
    await adminFetch("/api/admin/orders", { method: "PUT", body: JSON.stringify({ id, status }) });
  }
  function csv() {
    const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["order", "date", "name", "phone", "email", "governorate", "area", "address", "items", "subtotal", "shipping", "discount", "total", "status"]].concat(
      list.map((o) => [o.id.slice(0, 8), o.created_at, o.full_name, o.phone, o.email, o.governorate, o.area, o.address, (o.order_items || []).map((i) => `${i.name} ${i.size} x${i.qty}`).join(" | "), o.subtotal, o.shipping, o.discount, o.total, o.status]));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(q).join(",")).join("\n")], { type: "text/csv" }));
    a.download = "orders.csv"; a.click();
  }
  if (!list) return <p className="mut">Loading...</p>;
  const shown = flt === "all" ? list : list.filter((o) => o.status === flt);
  return (
    <div className="fade">
      <div className="row"><h2>Orders <small className="mut">({list.length})</small></h2><button className="btn sm" onClick={csv}>Download Excel (CSV)</button></div>
      <div className="pills">
        {["all", ...ST].map((s) => <button key={s} className={s === flt ? "on" : ""} onClick={() => setFlt(s)}>{s} {s === "all" ? list.length : list.filter((o) => o.status === s).length}</button>)}
      </div>
      {shown.length === 0 && <p className="mut">No orders here.</p>}
      {shown.map((o) => (
        <div className="ocard" key={o.id}>
          <div className="ohead" onClick={() => setOpen(open === o.id ? null : o.id)}>
            <b>#{o.id.slice(0, 8).toUpperCase()}</b>
            <span>{o.full_name}</span>
            <span className="mut">{new Date(o.created_at).toLocaleString()}</span>
            <b>{money(o.total)}</b>
            <span className={`st st-${o.status}`}>{o.status}</span>
          </div>
          {open === o.id && (
            <div className="obody">
              <div className="ogrid">
                <div><h5>Customer</h5><p>{o.full_name}<br />{o.phone}<br />{o.email}</p></div>
                <div><h5>Delivery</h5><p>{o.address}<br />{o.area}, {o.governorate}{o.postal_code ? ` ${o.postal_code}` : ""}</p></div>
                <div><h5>Payment</h5><p>Cash on delivery<br />Subtotal {money(o.subtotal)}<br />{o.discount > 0 && <>Discount -{money(o.discount)} ({o.discount_code})<br /></>}Shipping {money(o.shipping)}</p></div>
              </div>
              {(o.order_items || []).map((i) => <div className="oline" key={i.id}><span>{i.name} <small className="mut">{i.color} / {i.size}</small></span><span>x{i.qty}</span><span>{money(i.price * i.qty)}</span></div>)}
              <div className="pills">{ST.map((s) => <button key={s} className={s === o.status ? "on" : ""} onClick={() => setStatus(o.id, s)}>{s}</button>)}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
