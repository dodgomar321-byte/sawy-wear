import "./globals.css";
import { Poppins } from "next/font/google";
import { BRAND } from "@/lib/config";
import CartProvider from "@/components/CartProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SignupPrompt from "@/components/SignupPrompt";
import { getSettings } from "@/lib/data";
const font = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap" });
const SITE = "https://sawy-wear.vercel.app"; // change to your own domain later
const DESC = "T-shirts, compression, tanks and bottoms. Cash on delivery across Egypt.";
export const metadata = {
  metadataBase: new URL(SITE),
  title: BRAND.name,
  description: DESC,
  openGraph: { type: "website", url: SITE, siteName: BRAND.name, title: BRAND.name, description: DESC, images: [{ url: "/og.jpg", width: 1200, height: 630, alt: BRAND.name }] },
  twitter: { card: "summary_large_image", title: BRAND.name, description: DESC, images: ["/og.jpg"] },
};
export default async function RootLayout({ children }) {
  const st = await getSettings();
  return (
    <html lang="en">
      <body className={font.className}>
        <CartProvider>
          <div className="dark ann">{st.announcement}</div>
          <Header />
          <main>{children}</main>
          <Footer whatsapp={st.whatsapp} />
          <SignupPrompt />
        </CartProvider>
      </body>
    </html>
  );
}
