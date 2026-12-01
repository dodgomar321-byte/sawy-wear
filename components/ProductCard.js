import Link from "next/link";
import { money } from "@/lib/supabase";
import { ph } from "@/lib/placeholder";
const DOT = { black: "#111", white: "#fff", grey: "#8a8a8a", gray: "#8a8a8a", sand: "#d8c3a0", beige: "#d8c3a0", navy: "#1d2a4a", blue: "#2a5bd7", red: "#c62828", green: "#2e7d32", olive: "#6b6b2f", brown: "#6d4c41", yellow: "#f2c200", cyan: "#7dd3fc", pink: "#e8a0b8", orange: "#ef7b00", purple: "#6a3fa0" };
export default function ProductCard({ p, rank }) {
  const a = p.images?.[0] || ph(p.category);
  const b = p.images?.[1];
  const isNew = p.created_at && Date.now() - new Date(p.created_at) < 30 * 864e5;
  const label = p.is_future ? "SOON" : p.compare_price ? "SALE" : isNew ? "NEW" : null;
  const dots = (p.colors || []).filter((c) => DOT[c.toLowerCase()]);
  return (
    <Link href={`/product/${p.slug}`} className="card">
      <div className="card-img">
        <img className="im1" src={a} alt={p.name} loading="lazy" decoding="async" />
        {b && <img className="im2" src={b} alt="" loading="lazy" decoding="async" />}
        {label && <b className="tag">{label}</b>}
        {rank && <span className="rank">#{rank}</span>}
        {!p.is_future && <span className="qadd" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 016 0v2" /></svg></span>}
      </div>
      {dots.length > 0 && <div className="dots">{dots.map((c) => <i key={c} title={c} style={{ background: DOT[c.toLowerCase()] }} />)}</div>}
      <div className="card-info">
        <h3>{p.name}</h3>
        <small>{p.subtitle || "\u00a0"}</small>
        <p>{money(p.price)} {p.compare_price && <s>{money(p.compare_price)}</s>}</p>
      </div>
    </Link>
  );
}
