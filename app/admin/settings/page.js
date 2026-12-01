"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-client";
import { sb } from "@/lib/supabase-browser";
const FIELDS = [["announcement", "Top announcement bar text"], ["hero_eyebrow", "Home banner small text"], ["hero_title", "Home banner big title"], ["hero_sub", "Home banner sentence"], ["whatsapp", "WhatsApp number (with 20, no +)"]];
export default function Settings() {
  const [s, setS] = useState(null), [msg, setMsg] = useState("");
  useEffect(() => { adminFetch("/api/admin/settings").then((r) => r.json()).then((j) => setS(j.settings)); }, []);
  async function save(e) {
    e.preventDefault(); setMsg("Saving...");
    const r = await adminFetch("/api/admin/settings", { method: "PUT", body: JSON.stringify(s) });
    setMsg(r.ok ? "Saved. The site updates within seconds." : "Error: did you run perf.sql?");
  }
  async function pick(e) {
    const file = e.target.files[0]; if (!file) return;
    setMsg("Uploading banner...");
    const { data } = await sb.auth.getSession();
    const fd = new FormData(); fd.append("file", file);
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd, headers: { Authorization: `Bearer ${data.session.access_token}`, "x-admin-code": sessionStorage.getItem("sawy-admin-code") || "" } });
    const j = await r.json();
    if (!r.ok) { setMsg(j.error); return; }
    setS((x) => ({ ...x, hero_image: j.url })); setMsg("Banner uploaded. Press Save.");
  }
  if (!s) return <p className="mut">Loading...</p>;
  return (
    <div className="fade">
      <h2>Site texts</h2>
      <form onSubmit={save} className="form wide">
        {FIELDS.map(([k, l]) => <label className="fld" key={k}><span>{l}</span><input value={s[k] || ""} onChange={(e) => setS({ ...s, [k]: e.target.value })} /></label>)}
        <label className="fld"><span>Home banner image (wide photo, max 5MB)</span><input type="file" accept="image/*" onChange={pick} /></label>
        {s.hero_image && <div><img src={s.hero_image} alt="" style={{ maxWidth: 360, width: "100%" }} /><br /><button type="button" className="btn sm" onClick={() => setS({ ...s, hero_image: "" })}>Remove banner image</button></div>}
        <button className="btn">Save</button>{msg && <p className="mut">{msg}</p>}
      </form>
    </div>
  );
}
