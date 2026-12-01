"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BRAND, CATEGORIES } from "@/lib/config";
import { sb } from "@/lib/supabase-browser";
import { useCart } from "./CartProvider";
const Ico = ({ d, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const MENU = <><path d="M3 6h18" /><path d="M3 12h18" /><path d="M3 18h18" /></>;
const CLOSE = <><path d="M6 6l12 12" /><path d="M18 6L6 18" /></>;
const SEARCH = <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>;
const USER = <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>;
const BAG = <><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 016 0v2" /></>;
export default function Header() {
  const { count } = useCart();
  const router = useRouter();
  const [user, setUser] = useState(null), [open, setOpen] = useState(false), [find, setFind] = useState(false), [q, setQ] = useState("");
  useEffect(() => {
    sb.auth.getSession().then(({ data }) => setUser(data.session?.user || null));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setUser(s?.user || null));
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);
  const go = () => setOpen(false);
  function search(e) { e.preventDefault(); setFind(false); go(); router.push(`/collection?q=${encodeURIComponent(q)}`); }
  return (
    <>
      <header className="dark nav">
        <div className="nav-l">
          <button className="ib" onClick={() => setOpen(!open)} aria-label="Menu"><Ico d={open ? CLOSE : MENU} /></button>
          <button className="ib" onClick={() => setFind(!find)} aria-label="Search"><Ico d={SEARCH} /></button>
        </div>
        <Link href="/" className="logo" onClick={go}>{BRAND.name}</Link>
        <div className="nav-r">
          <Link className="ib" href={user ? "/account" : "/login"} aria-label="Account"><Ico d={USER} /></Link>
          <Link className="ib bagw" href="/cart" aria-label="Cart"><Ico d={BAG} />{count > 0 && <b className="badge">{count}</b>}</Link>
        </div>
      </header>
      {find && (
        <form className="dark sbar" onSubmit={search}>
          <input autoFocus placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn sm">Search</button>
        </form>
      )}
      <div className={`drawer-bg ${open ? "show" : ""}`} onClick={go} />
      <aside className={`dark drawer ${open ? "show" : ""}`}>
        <button className="dclose" onClick={go} aria-label="Close">×</button>
        <div className="dcols">
          <div>
            <h4>Clothing</h4>
            <Link href="/collection" onClick={go}>All Products</Link>
            {CATEGORIES.map((c) => <Link key={c.id} href={`/collection?cat=${c.id}`} onClick={go}>{c.label}</Link>)}
          </div>
          <div>
            <h4>Featured</h4>
            <Link href="/collection?show=sale" onClick={go} className="red">Sale</Link>
            <Link href="/collection" onClick={go}>New Arrivals <sup>NEW</sup></Link>
            <Link href="/collection?show=best" onClick={go}>Best Sellers</Link>
            <Link href="/collection?show=soon" onClick={go}>Coming Soon</Link>
          </div>
        </div>
        <div className="dfoot">
          <Link href="/p/exchange-return" onClick={go}>Exchange Your Item</Link>
          <Link href="/p/faq" onClick={go}>FAQ</Link>
          <Link href="/p/contact" onClick={go}>Contact Us</Link>
          <Link href="/p/track" onClick={go}>Track Your Order</Link>
          {user && <a href="#" onClick={(e) => { e.preventDefault(); sb.auth.signOut(); go(); }}>Logout</a>}
        </div>
      </aside>
    </>
  );
}
