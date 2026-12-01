import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getCollection, PAGE_SIZE } from "@/lib/data";
import { CATEGORIES, catLabel } from "@/lib/config";
const SHOW = { best: "Best sellers", sale: "Sale", soon: "Coming soon" };
export default async function Collection({ searchParams }) {
  const sp = await searchParams;
  const cat = CATEGORIES.some((c) => c.id === sp.cat) ? sp.cat : "all";
  const show = SHOW[sp.show] ? sp.show : "";
  const q = (sp.q || "").toString().slice(0, 60).replace(/[%,()]/g, " ").trim();
  const page = Math.max(1, parseInt(sp.page || "1", 10) || 1);
  let r = { rows: [], count: 0 };
  try { r = await getCollection(cat, page, q, show); } catch {}
  const pages = Math.max(1, Math.ceil(r.count / PAGE_SIZE));
  const qs = (o) => { const u = new URLSearchParams(); Object.entries(o).forEach(([k, v]) => v && u.set(k, v)); const t = u.toString(); return `/collection${t ? `?${t}` : ""}`; };
  const title = q ? `Search: ${q}` : show ? SHOW[show] : cat === "all" ? "Full collection" : catLabel(cat);
  return (
    <section className="sec">
      <h2 className="cap">{title}</h2>
      <div className="filters">
        <Link href={qs({ show })} className={cat === "all" ? "on" : ""}>All</Link>
        {CATEGORIES.map((c) => <Link key={c.id} href={qs({ cat: c.id, show })} className={c.id === cat ? "on" : ""}>{c.label}</Link>)}
        <span className="mut">{r.count} products</span>
      </div>
      <div className="grid">{r.rows.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      {r.rows.length === 0 && <p className="mut">No products found.</p>}
      {pages > 1 && (
        <div className="pg">
          {page > 1 ? <Link href={qs({ cat: cat === "all" ? "" : cat, show, q, page: page - 1 })}>Previous</Link> : <span className="off">Previous</span>}
          <span>Page {page} of {pages}</span>
          {page < pages ? <Link href={qs({ cat: cat === "all" ? "" : cat, show, q, page: page + 1 })}>Next</Link> : <span className="off">Next</span>}
        </div>
      )}
    </section>
  );
}
