"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { sb } from "@/lib/supabase-browser";
import { money } from "@/lib/supabase";
export default function ThankYou({ params }) {
  const { id } = use(params);
  const [o, setO] = useState(null);
  useEffect(() => { sb.from("orders").select("*").eq("id", id).maybeSingle().then(({ data }) => setO(data)); }, [id]);
  return (
    <section className="sec narrow center">
      <h2>Thank you! Order received</h2>
      <p>Order #{id.slice(0, 8).toUpperCase()}</p>
      {o && <><p>Total to pay on delivery: <b>{money(o.total)}</b></p><p className="mut">We'll call you on {o.phone} to confirm. Delivery in 1-3 working days.</p><p className="mut">A confirmation email was sent to {o.email} (check spam too).</p></>}
      <Link href="/collection" className="btn">Keep shopping</Link>
    </section>
  );
}
