"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { sb } from "@/lib/supabase-browser";
import { money } from "@/lib/supabase";
export default function Checkout() {
  const router = useRouter();
  const { items, subtotal, clear, key, ready } = useCart();
  const [govs, setGovs] = useState([]);
  const [token, setToken] = useState(null);
  const [f, setF] = useState({ email: "", first_name: "", last_name: "", address: "", area: "", governorate_id: "", postal_code: "", phone: "" });
  const [code, setCode] = useState(""), [pct, setPct] = useState(0), [codeMsg, setCodeMsg] = useState("");
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => {
    sb.auth.getSession().then(({ data }) => {
      if (!data.session) router.replace("/login?next=/checkout");
      else { setToken(data.session.access_token); const em = data.session.user.email; if (em && !em.endsWith("@phone.sawywear.app")) setF((x) => ({ ...x, email: em })); }
    });
    sb.from("governorates").select("*").order("id").then(({ data }) => setGovs(data || []));
  }, [router]);
  useEffect(() => { if (ready && items.length === 0 && !busy) router.replace("/cart"); }, [ready, items.length, busy, router]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const gov = govs.find((g) => String(g.id) === String(f.governorate_id));
  const shipping = gov ? Number(gov.shipping_cost) : 0;
  const discount = Math.round((subtotal * pct) / 100);
  const total = subtotal - discount + shipping;
  async function applyCode() {
    setCodeMsg("");
    const r = await fetch("/api/discount", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
    if (r.ok) { const j = await r.json(); setPct(j.percent); setCodeMsg(`${j.percent}% off applied`); } else { setPct(0); setCodeMsg("Invalid code"); }
  }
  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    const r = await fetch("/api/order", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...f, code: pct ? code : "", items: items.map((i) => ({ id: i.id, size: i.size, color: i.color, qty: i.qty })) }),
    });
    const j = await r.json();
    if (!r.ok) { setBusy(false); return setErr(j.error || "Something went wrong"); }
    clear(); router.push(`/thank-you/${j.id}`);
  }
  if (!ready || !token) return null;
  return (
    <form className="co" onSubmit={submit}>
      <div>
        <h3>Contact</h3>
        <input type="email" placeholder="Email" value={f.email} onChange={set("email")} required />
        <h3>Delivery</h3>
        <input value="Egypt" disabled />
        <div className="two"><input placeholder="First name" value={f.first_name} onChange={set("first_name")} required /><input placeholder="Last name" value={f.last_name} onChange={set("last_name")} required /></div>
        <input placeholder="Full address (Apartment, Floor, etc.)" value={f.address} onChange={set("address")} required />
        <div className="three">
          <input placeholder="Area / المنطقة" value={f.area} onChange={set("area")} required />
          <select value={f.governorate_id} onChange={set("governorate_id")} required>
            <option value="">Governorate</option>
            {govs.map((g) => <option key={g.id} value={g.id}>{g.name_en} - {g.name_ar}</option>)}
          </select>
          <input placeholder="Postal code (optional)" value={f.postal_code} onChange={set("postal_code")} />
        </div>
        <input placeholder="Phone (01XXXXXXXXX)" inputMode="tel" value={f.phone} onChange={set("phone")} required />
        <h3>Shipping method</h3>
        <div className="opt on"><span>Shipping ({gov?.delivery_days || "1-3"} working days)</span><b>{gov ? money(shipping) : "Choose governorate"}</b></div>
        <h3>Payment</h3>
        <div className="opt on"><span>Cash on Delivery (COD)</span></div>
        <div className="opt dis"><span>Debit/Credit cards/Wallets</span><small>Coming soon</small></div>
        <div className="opt dis"><span>valU</span><small>Coming soon</small></div>
        {err && <p className="err">{err}</p>}
        <button className="btn full" disabled={busy}>{busy ? "Placing order..." : "Confirm order"}</button>
      </div>
      <aside>
        {items.map((i) => (
          <div className="line" key={key(i)}>
            <div className="thumb" style={i.image ? { backgroundImage: `url(${i.image})` } : {}}><em>{i.qty}</em></div>
            <div className="grow"><b>{i.name}</b><small>{i.color} / {i.size}</small></div>
            <div className="lp">{money(i.price * i.qty)}</div>
          </div>
        ))}
        <div className="codebox"><input placeholder="Discount code" value={code} onChange={(e) => setCode(e.target.value)} /><button type="button" onClick={applyCode}>Apply</button></div>
        {codeMsg && <p className={pct ? "ok" : "err"}>{codeMsg}</p>}
        <div className="sum"><span>Subtotal · {items.reduce((s, i) => s + i.qty, 0)} items</span><span>{money(subtotal)}</span></div>
        {pct > 0 && <div className="sum"><span>Discount</span><span>- {money(discount)}</span></div>}
        <div className="sum"><span>Shipping</span><span>{gov ? money(shipping) : "-"}</span></div>
        <div className="sum big"><span>Total</span><b>{money(total)}</b></div>
      </aside>
    </form>
  );
}
