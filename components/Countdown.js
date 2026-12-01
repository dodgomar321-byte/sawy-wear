"use client";
import { useEffect, useState } from "react";
export default function Countdown({ to }) {
  const [t, setT] = useState(null);
  useEffect(() => {
    const tick = () => setT(Math.max(0, new Date(to) - Date.now()));
    tick(); const i = setInterval(tick, 1000); return () => clearInterval(i);
  }, [to]);
  if (t === null) return null;
  const d = Math.floor(t / 864e5), h = Math.floor(t / 36e5) % 24, m = Math.floor(t / 6e4) % 60, s = Math.floor(t / 1e3) % 60;
  return (
    <div className="count">
      {[["days", d], ["hrs", h], ["min", m], ["sec", s]].map(([l, v]) => (
        <div key={l}><strong>{String(v).padStart(2, "0")}</strong><small>{l}</small></div>
      ))}
    </div>
  );
}
