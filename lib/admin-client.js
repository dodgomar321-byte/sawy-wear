import { sb } from "./supabase-browser";
// fetch helper for admin pages: adds login token + access code.
export async function adminFetch(url, opts = {}) {
  const { data } = await sb.auth.getSession();
  const token = data.session?.access_token || "";
  const code = sessionStorage.getItem("sawy-admin-code") || "";
  return fetch(url, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, "x-admin-code": code, ...(opts.headers || {}) },
  });
}
