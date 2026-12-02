"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { sb } from "@/lib/supabase-browser";
export default function ResetPassword() {
  const [ready, setReady] = useState(false), [checked, setChecked] = useState(false);
  const [pw, setPw] = useState(""), [pw2, setPw2] = useState(""), [msg, setMsg] = useState(""), [done, setDone] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => {
    const { data: sub } = sb.auth.onAuthStateChange((ev, session) => {
      if (ev === "PASSWORD_RECOVERY" || (ev === "SIGNED_IN" && session)) { setReady(true); setChecked(true); }
    });
    const t = setTimeout(async () => {
      const { data } = await sb.auth.getSession();
      if (data.session) setReady(true);
      setChecked(true);
    }, 1200);
    return () => { sub.subscription.unsubscribe(); clearTimeout(t); };
  }, []);
  async function submit(e) {
    e.preventDefault(); setMsg("");
    if (pw.length < 6) return setMsg("Password must be at least 6 characters.");
    if (pw !== pw2) return setMsg("The two passwords do not match.");
    setBusy(true);
    const { error } = await sb.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setMsg("Could not set the password. The link may have expired. Request a new one.");
    setDone(true);
    await sb.auth.signOut();
  }
  return (
    <section className="sec narrow">
      <h2>Set a new password</h2>
      {done ? (
        <p className="mut">Password changed. <Link href="/login" className="lnk">Login</Link> with your new password.</p>
      ) : ready ? (
        <form onSubmit={submit} className="form">
          <input type="password" placeholder="New password (min 6 characters)" value={pw} onChange={(e) => setPw(e.target.value)} required />
          <input type="password" placeholder="Repeat new password" value={pw2} onChange={(e) => setPw2(e.target.value)} required />
          {msg && <p className="err">{msg}</p>}
          <button className="btn" disabled={busy}>{busy ? "..." : "Save password"}</button>
        </form>
      ) : checked ? (
        <p className="mut">This link is invalid or has expired. Message us on WhatsApp and we will send a new one. <Link href="/login" className="lnk">Back to login</Link></p>
      ) : <p className="mut">Loading...</p>}
    </section>
  );
}
