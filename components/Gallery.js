"use client";
import { useState } from "react";
import { ph } from "@/lib/placeholder";
export default function Gallery({ images, category }) {
  const list = images?.length ? images : [ph(category)];
  const [i, setI] = useState(0);
  return (
    <div className="gal">
      <div className="prod-img" style={{ backgroundImage: `url(${list[i]})` }} />
      {list.length > 1 && <div className="thumbs">{list.map((u, k) => <button key={u} className={k === i ? "on" : ""} style={{ backgroundImage: `url(${u})` }} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`} />)}</div>}
    </div>
  );
}
