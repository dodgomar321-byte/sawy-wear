"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch } from "@/lib/admin-client";
import { sb } from "@/lib/supabase-browser";
import { CATEGORIES } from "@/lib/config";
async function shrink(file) { // resize big phone photos to max 1400px JPEG before upload (faster site, smaller storage)
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") return file;
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
}
const EMPTY = { name: "", name_ar: "", subtitle: "", description: "", price: "", compare_price: "", category: "tops", sizes: "S,M,L,XL", colors: "", stock: 20, is_best_seller: false, is_future: false, release_date: "", active: true, images: [] };
export default function Edit({ params }) {
  const { id } = use(params);
  const isNew = id === "new";
  const router = useRouter();
  const [f, setF] = useState(EMPTY);
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => {
    if (isNew) return;
    adminFetch(`/api/admin/products?id=${id}`).then((r) => r.json()).then(({ product: p }) => {
      if (p) setF({ ...p, sizes: (p.sizes || []).join(","), colors: (p.colors || []).join(","), compare_price: p.compare_price ?? "", release_date: p.release_date ? p.release_date.slice(0, 16) : "", images: p.images || [] });
    });
  }, [id, isNew]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  async function upload(e) {
    setMsg("Uploading...");
    const { data } = await sb.auth.getSession();
    const urls = [];
    for (const file of e.target.files) {
      const fd = new FormData(); fd.append("file", await shrink(file));
      const r = await fetch("/api/admin/upload", { method: "POST", body: fd, headers: { Authorization: `Bearer ${data.session.access_token}`, "x-admin-code": sessionStorage.getItem("sawy-admin-code") || "" } });
      const j = await r.json();
      if (!r.ok) { setMsg(j.error); return; }
      urls.push(j.url);
    }
    setF((x) => ({ ...x, images: [...x.images, ...urls] })); setMsg("Uploaded. Press Save.");
  }
  const move = (i, d) => setF((x) => { const a = [...x.images]; const j = i + d; if (j < 0 || j >= a.length) return x; [a[i], a[j]] = [a[j], a[i]]; return { ...x, images: a }; });
  async function save(e) {
    e.preventDefault(); setBusy(true); setMsg("");
    const body = { ...f, id: isNew ? undefined : id, release_date: f.release_date ? new Date(f.release_date).toISOString() : null };
    const r = await adminFetch("/api/admin/products", { method: isNew ? "POST" : "PUT", body: JSON.stringify(body) });
    const j = await r.json(); setBusy(false);
    if (!r.ok) return setMsg(j.error || "Error");
    router.push("/admin/products");
  }
  const L = (t, el) => <label className="fld"><span>{t}</span>{el}</label>;
  return (
    <>
      <h2>{isNew ? "Add product" : "Edit product"}</h2>
      <form onSubmit={save} className="form wide">
        {L("Name (English)", <input value={f.name} onChange={set("name")} required />)}
        {L("Name (Arabic)", <input value={f.name_ar || ""} onChange={set("name_ar")} />)}
        {L("Small subtitle (e.g. Wide Leg)", <input value={f.subtitle || ""} onChange={set("subtitle")} />)}
        {L("Description", <textarea rows={3} value={f.description || ""} onChange={set("description")} />)}
        <div className="two">
          {L("Price (EGP)", <input type="number" value={f.price} onChange={set("price")} required />)}
          {L("Old price (optional, shows sale)", <input type="number" value={f.compare_price} onChange={set("compare_price")} />)}
        </div>
        <div className="two">
          {L("Category", <select value={f.category || ""} onChange={set("category")}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>)}
          {L("Stock", <input type="number" value={f.stock} onChange={set("stock")} />)}
        </div>
        <div className="two">
          {L("Sizes (comma separated)", <input value={f.sizes} onChange={set("sizes")} />)}
          {L("Colors (comma separated)", <input value={f.colors} onChange={set("colors")} />)}
        </div>
        <label className="chk"><input type="checkbox" checked={f.is_best_seller} onChange={set("is_best_seller")} /> Best seller</label>
        <label className="chk"><input type="checkbox" checked={f.is_future} onChange={set("is_future")} /> Future collection (not for sale yet)</label>
        {f.is_future && L("Release date", <input type="datetime-local" value={f.release_date} onChange={set("release_date")} />)}
        <label className="chk"><input type="checkbox" checked={f.active} onChange={set("active")} /> Visible on the site</label>
        <h4>Photos (first photo is the main one, second shows on hover)</h4>
        <div className="imgs">
          {f.images.map((u, i) => (
            <div key={u} className="im"><div className="mini big" style={{ backgroundImage: `url(${u})` }} />
              <div><button type="button" onClick={() => move(i, -1)}>←</button><button type="button" onClick={() => move(i, 1)}>→</button><button type="button" onClick={() => setF({ ...f, images: f.images.filter((x) => x !== u) })}>×</button></div></div>
          ))}
        </div>
        <input type="file" accept="image/*" multiple onChange={upload} />
        {msg && <p className="mut">{msg}</p>}
        <button className="btn" disabled={busy}>{busy ? "Saving..." : "Save"}</button>
      </form>
    </>
  );
}
