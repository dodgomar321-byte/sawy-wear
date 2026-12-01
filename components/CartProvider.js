"use client";
import { createContext, useContext, useEffect, useState } from "react";
const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
const key = (i) => `${i.id}|${i.size}|${i.color || ""}`;
export default function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem("sawy-cart") || "[]")); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem("sawy-cart", JSON.stringify(items)); }, [items, ready]);
  const add = (item) => setItems((c) => {
    const k = key(item); const f = c.find((x) => key(x) === k);
    if (f) return c.map((x) => (key(x) === k ? { ...x, qty: Math.min(10, x.qty + item.qty) } : x));
    return [...c, item];
  });
  const setQty = (k, qty) => setItems((c) => c.map((x) => (key(x) === k ? { ...x, qty: Math.max(1, Math.min(10, qty)) } : x)));
  const remove = (k) => setItems((c) => c.filter((x) => key(x) !== k));
  const clear = () => setItems([]);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  return <Ctx.Provider value={{ items, add, setQty, remove, clear, count, subtotal, ready, key }}>{children}</Ctx.Provider>;
}
