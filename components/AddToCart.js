"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { ph } from "@/lib/placeholder";
export default function AddToCart({ p }) {
  const { add } = useCart();
  const [size, setSize] = useState(null);
  const [color, setColor] = useState(p.colors?.[0] || "");
  const [msg, setMsg] = useState("");
  const out = p.stock <= 0 && !p.is_future;
  function go() {
    if (!size) return setMsg("Pick a size first");
    add({ id: p.id, slug: p.slug, name: p.name, price: Number(p.price), image: p.images?.[0] || ph(p.category), size, color, qty: 1 });
    setMsg("added");
  }
  return (
    <>
      <h4>Size</h4>
      <div className="chips">{(p.sizes || []).map((s) => <button key={s} className={s === size ? "on" : ""} onClick={() => { setSize(s); setMsg(""); }}>{s}</button>)}</div>
      {p.colors?.length > 0 && (<><h4>Color</h4><div className="chips">{p.colors.map((c) => <button key={c} className={c === color ? "on" : ""} onClick={() => setColor(c)}>{c}</button>)}</div></>)}
      <button className="btn" disabled={p.is_future || out} onClick={go}>{p.is_future ? "Coming soon" : out ? "Sold out" : "Add to cart"}</button>
      {msg === "added" ? <p className="ok">Added. <Link href="/cart">View cart</Link></p> : msg && <p className="err">{msg}</p>}
    </>
  );
}
