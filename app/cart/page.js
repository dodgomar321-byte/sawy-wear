"use client";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { money } from "@/lib/supabase";
export default function Cart() {
  const { items, setQty, remove, subtotal, key, ready } = useCart();
  if (!ready) return null;
  if (items.length === 0) return <section className="sec"><h2>Your cart is empty</h2><Link href="/collection" className="btn">Shop now</Link></section>;
  return (
    <section className="sec narrow">
      <h2>Cart</h2>
      {items.map((i) => {
        const k = key(i);
        return (
          <div className="line" key={k}>
            <div className="thumb" style={i.image ? { backgroundImage: `url(${i.image})` } : {}} />
            <div className="grow"><b>{i.name}</b><small>{i.color} / {i.size}</small></div>
            <div className="qty"><button onClick={() => setQty(k, i.qty - 1)}>-</button><span>{i.qty}</span><button onClick={() => setQty(k, i.qty + 1)}>+</button></div>
            <div className="lp">{money(i.price * i.qty)}</div>
            <button className="x" onClick={() => remove(k)}>×</button>
          </div>
        );
      })}
      <div className="sum"><span>Subtotal</span><b>{money(subtotal)}</b></div>
      <p className="mut">Shipping and discount code at checkout.</p>
      <Link href="/checkout" className="btn">Checkout</Link>
    </section>
  );
}
