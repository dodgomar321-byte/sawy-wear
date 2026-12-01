"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { sb } from "@/lib/supabase-browser";
import { money } from "@/lib/supabase";
export default function Account() {
  const router = useRouter();
  const [user, setUser] = useState(null), [prof, setProf] = useState(null), [orders, setOrders] = useState(null);
  const [pw, setPw] = useState(""), [pmsg, setPmsg] = useState("");
  async function changePw(e) {
    e.preventDefault();
    if (pw.length < 6) return setPmsg("Password must be at least 6 characters.");
    const { error } = await sb.auth.updateUser({ password: pw });
    setPmsg(error ? "Could not change the password. Log in again and retry." : "Password changed."); setPw("");
  }
  useEffect(() => {
    sb.auth.getSession().then(async ({ data }) => {
      if (!data.session) return router.replace("/login?next=/account");
      setUser(data.session.user);
      const uid = data.session.user.id;
      const [p, o] = await Promise.all([
        sb.from("profiles").select("full_name,phone").eq("id", uid).maybeSingle(),
        sb.from("orders").select("id,created_at,total,status,order_items(name,size,color,qty)").eq("user_id", uid).order("created_at", { ascending: false }).limit(50),
      ]);
      setProf(p.data); setOrders(o.data || []);
    });
  }, [router]);
  if (!user) return null;
  const id = user.email?.endsWith("@phone.sawywear.app") ? prof?.phone || user.email.split("@")[0] : user.email;
  return (
    <section className="sec narrow fade">
      <h2>My account</h2>
      <div className="acc-card"><b>{prof?.full_name || "Welcome"}</b><br /><span className="mut">{id}</span></div>
      <h3>Change password</h3>
      <form onSubmit={changePw} className="form"><input type="password" placeholder="New password (min 6 characters)" value={pw} onChange={(e) => setPw(e.target.value)} /><button className="btn sm">Change password</button>{pmsg && <p className="mut">{pmsg}</p>}</form>
      <h3>My orders</h3>
      {!orders ? <p className="mut">Loading...</p> : orders.length === 0 ? <p className="mut">No orders yet. <Link href="/collection" className="lnk">Start shopping</Link></p> : orders.map((o) => (
        <div className="acc-card" key={o.id}>
          <div className="row" style={{ marginBottom: 6 }}><b>#{o.id.slice(0, 8).toUpperCase()}</b><span className={`st st-${o.status}`}>{o.status}</span></div>
          <small className="mut">{new Date(o.created_at).toLocaleDateString()}</small>
          {(o.order_items || []).map((i, k) => <p key={k}>{i.name} <small className="mut">{i.color} {i.size} x{i.qty}</small></p>)}
          <b>{money(o.total)}</b>
        </div>
      ))}
    </section>
  );
}
