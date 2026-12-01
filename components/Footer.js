import Link from "next/link";
import { BRAND, CATEGORIES } from "@/lib/config";
const HELP = [["Search", "/collection?q="], ["Exchange/Return", "/p/exchange-return"], ["Track your order", "/p/track"], ["FAQ", "/p/faq"], ["Terms of Service", "/p/terms"], ["Privacy Policy", "/p/privacy"], ["Contact Us", "/p/contact"], ["About Us", "/p/about"]];
export default function Footer({ whatsapp }) {
  return (
    <footer className="dark foot">
      <div className="foot-in">
        <div>
          <h5>SHOP BY CATEGORY</h5>
          <Link href="/collection">All products</Link>
          {CATEGORIES.map((c) => <Link key={c.id} href={`/collection?cat=${c.id}`}>{c.label}</Link>)}
        </div>
        <div>
          <h5>HELP CENTER</h5>
          {HELP.map(([l, h]) => <Link key={l} href={h}>{l}</Link>)}
          <a href={`https://wa.me/${whatsapp || BRAND.whatsapp}`}>WhatsApp</a>
        </div>
      </div>
      <p className="copy">Copyright © {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
    </footer>
  );
}
