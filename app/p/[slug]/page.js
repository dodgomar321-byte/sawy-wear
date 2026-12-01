import Link from "next/link";
import { notFound } from "next/navigation";
import { PAGES } from "@/lib/pages";
import { getSettings } from "@/lib/data";
export const revalidate = 300;
export async function generateStaticParams() { return Object.keys(PAGES).map((slug) => ({ slug })); }
export default async function Info({ params }) {
  const { slug } = await params;
  const pg = PAGES[slug];
  if (!pg) notFound();
  const st = await getSettings();
  return (
    <section className="sec narrow2 info">
      <h2>{pg.title}</h2>
      {pg.body.map((t, i) => <p key={i}>{t}</p>)}
      {pg.whatsapp && <a className="btn" href={`https://wa.me/${st.whatsapp}`}>Chat on WhatsApp</a>}
      {pg.account && <Link className="btn" href="/account">My orders</Link>}
    </section>
  );
}
