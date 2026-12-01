"use client";
import { useRef } from "react";
export default function Slider({ children }) {
  const ref = useRef(null);
  const go = (d) => ref.current.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="slider">
      <button className="arr l" onClick={() => go(-1)} aria-label="Previous">‹</button>
      <div className="track" ref={ref}>{children}</div>
      <button className="arr r" onClick={() => go(1)} aria-label="Next">›</button>
    </div>
  );
}
