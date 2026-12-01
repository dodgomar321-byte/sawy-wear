import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import Countdown from "@/components/Countdown";
import { ph } from "@/lib/placeholder";
import { getHome, getSettings } from "@/lib/data";
import { HOME_TILES } from "@/lib/config";
export const revalidate = 60; // page is rebuilt at most once a minute, everyone else gets the saved copy
const FAQ = [
  ["How does payment work?", "Cash on delivery. You pay the courier when your order arrives. Cards and installments are coming soon."],
  ["How long does delivery take?", "1-3 working days. The shipping price depends on your governorate and is shown at checkout before you confirm."],
  ["How do I choose my size?", "Open any product and tap Size chart. Not sure? Message us on WhatsApp."],
  ["Can I use a discount code?", "Yes, enter it on the checkout page and press Apply."],
];
export default async function Home() {
  let d = { n: [], b: [], f: [] };
  try { d = await getHome(); } catch {}
  const st = await getSettings();
  const fut = d.f;
  return (
    <>
      <section className="hero dark photo" style={{ backgroundImage: `url(${st.hero_image || "/banner-user.jpg"})` }}>
        <div className="hero-in">
          <p className="eyebrow">{st.hero_eyebrow}</p>
          <h1>{st.hero_title}</h1>
          <p className="sub">{st.hero_sub}</p>
          <Link href="/collection" className="btn">Shop the collection</Link>
        </div>
      </section>
      {d.n.length > 0 && (
        <section className="sec">
          <h2 className="ctr">New arrivals</h2>
          <div className="grid g4">{d.n.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}</div>
          <div className="more"><Link href="/collection" className="btn">View all</Link></div>
        </section>
      )}
      {d.b.length > 0 && (
        <section className="sec">
          <h2 className="ctr">Best sellers</h2>
          <div className="grid g4">{d.b.slice(0, 4).map((p, i) => <ProductCard key={p.id} p={p} rank={i + 1} />)}</div>
          <div className="more"><Link href="/collection?show=best" className="btn">View all</Link></div>
        </section>
      )}
      <section className="sec">
        <h2 className="ctr">Shop by category</h2>
        <div className="tiles">
          {HOME_TILES.map((t) => <Link key={t.id} href={`/collection?cat=${t.id}`} className="tile" style={{ backgroundImage: `url(${ph(t.id)})` }}><span>{t.label}</span></Link>)}
        </div>
      </section>
      {fut.length > 0 && (
        <div className="dark band">
          <section className="sec">
            <p className="eyebrow">FUTURE COLLECTION</p>
            <h2>Coming soon</h2>
            {fut[0].release_date && <Countdown to={fut[0].release_date} />}
            <div className="grid">{fut.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          </section>
        </div>
      )}
      <section className="sec narrow2">
        <h2>Frequently asked questions</h2>
        {FAQ.map(([q, a]) => <details className="faq" key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
    </>
  );
}
