import { unstable_cache } from "next/cache";
import { supabase } from "./supabase";
import { BRAND } from "./config";
// Cached reads: the database is asked at most once a minute per query, however many visitors come.
// Admin changes clear the cache right away (revalidateTag), so edits show up instantly.
const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const LIST = "id,slug,name,subtitle,price,compare_price,category,images,sizes,is_future,is_best_seller,release_date,created_at";
export const PAGE_SIZE = 12;

export const getHome = unstable_cache(async () => {
  const base = () => supabase.from("products").select(LIST).eq("active", true);
  const [n, b, f] = await Promise.all([
    base().eq("is_future", false).order("created_at", { ascending: false }).limit(10),
    base().eq("is_future", false).eq("is_best_seller", true).limit(8),
    base().eq("is_future", true).order("release_date").limit(4),
  ]);
  return { n: ok(n), b: ok(b), f: ok(f) };
}, ["home-v1"], { revalidate: 60, tags: ["products"] });

export const getCollection = unstable_cache(async (cat, page, q = "", flt = "all") => {
  let query = supabase.from("products").select(LIST, { count: "exact" }).eq("active", true).eq("is_future", flt === "soon").order("created_at", { ascending: false });
  if (cat !== "all") query = query.eq("category", cat);
  if (flt === "best") query = query.eq("is_best_seller", true);
  if (flt === "sale") query = query.not("compare_price", "is", null);
  const term = String(q).replace(/[%,()*]/g, " ").trim().slice(0, 40);
  if (term) query = query.or(`name.ilike.%${term}%,subtitle.ilike.%${term}%`);
  const from = (page - 1) * PAGE_SIZE;
  const r = await query.range(from, from + PAGE_SIZE - 1);
  return { rows: ok(r), count: r.count || 0 };
}, ["collection-v2"], { revalidate: 60, tags: ["products"] });

export const getProduct = unstable_cache(async (slug) => {
  return ok(await supabase.from("products").select("*").eq("slug", slug).eq("active", true).maybeSingle());
}, ["product-v1"], { revalidate: 60, tags: ["products"] });

const DEFAULTS = { announcement: BRAND.announcement, hero_eyebrow: "NEW COLLECTION", hero_title: "New arrivals are in", hero_sub: "T-shirts, compression, tanks and bottoms. Cash on delivery across Egypt.", hero_image: "", whatsapp: BRAND.whatsapp };
export const getSettings = unstable_cache(async () => {
  try {
    const rows = ok(await supabase.from("site_settings").select("key,value"));
    const s = { ...DEFAULTS };
    rows.forEach((r) => { if (r.value) s[r.key] = r.value; });
    return s;
  } catch { return DEFAULTS; }
}, ["settings-v1"], { revalidate: 60, tags: ["settings"] });
export const SETTING_KEYS = Object.keys(DEFAULTS);
