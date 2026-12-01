import { notFound } from "next/navigation";
import { money } from "@/lib/supabase";
import { getProduct } from "@/lib/data";
import SizeChart from "@/components/SizeChart";
import AddToCart from "@/components/AddToCart";
import Gallery from "@/components/Gallery";
export const revalidate = 60;
export async function generateStaticParams() { return []; } // pages are built on first visit, then cached
export async function generateMetadata({ params }) {
  const { slug } = await params;
  try { const p = await getProduct(slug); return p ? { title: `${p.name} | SAWY WEAR`, description: p.description || p.name } : {}; } catch { return {}; }
}
export default async function Product({ params }) {
  const { slug } = await params;
  let p = null;
  try { p = await getProduct(slug); } catch {}
  if (!p) notFound();
  return (
    <section className="sec prod">
      <Gallery images={p.images} category={p.category} />
      <div className="pinfo">
        <h1>{p.name}</h1>
        {p.subtitle && <p className="mut">{p.subtitle}</p>}
        <p className="price">{money(p.price)} {p.compare_price && <s>{money(p.compare_price)}</s>}</p>
        <p className="desc">{p.description}</p>
        <AddToCart p={p} />
        <SizeChart />
      </div>
    </section>
  );
}
