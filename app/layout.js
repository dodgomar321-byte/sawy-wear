import "./globals.css";
import { Poppins } from "next/font/google";
import { BRAND } from "@/lib/config";
import CartProvider from "@/components/CartProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SignupPrompt from "@/components/SignupPrompt";
import { getSettings } from "@/lib/data";
const font = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap" });
export const metadata = { title: BRAND.name, description: BRAND.tagline };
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
