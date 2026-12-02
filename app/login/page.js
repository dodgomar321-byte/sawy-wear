"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { sb, toEmail, isPhone } from "@/lib/supabase-browser";
import { BRAND } from "@/lib/config";
function Form() {
  const router = useRouter();
  const next = useSearchParams().get("next") || "/";
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ name: "", id: "", pw: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [showReset, setShowReset] = useState(false), [rmail, setRmail] = useState(""), [rmsg, setRmsg] = useState("");
  async function sendReset(e) {
    e.preventDefault(); setRmsg("");
    const em = rmail.trim().toLowerCase();
    if (!em.includes("@")) return setRmsg("Enter the email you signed up with. If you signed up with a phone number, use WhatsApp below.");
    setBusy(true);
    const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: "https://sawy-wear.vercel.app/reset-password" });
    setBusy(false);
    setRmsg(error ? "Could not send the email. Try again in a minute or message us on WhatsApp." : "If this email has an account, a reset link is on its way. Check your inbox and spam.");
  }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    const email = toEmail(f.id);
    if (isPhone(f.id) && !/^01[0125]\d{8}$/.test(f.id.replace(/\D/g, ""))) { setBusy(false); return setErr("Enter a valid Egyptian phone like 01012345678, or an email."); }
    if (f.pw.length < 6) { setBusy(false); return setErr("Password must be at least 6 characters."); }
    if (mode === "signup") {
      const r = await fetch("/api/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: f.name, id: f.id, pw: f.pw }) });
      const j = await r.json();
      if (!r.ok) { setBusy(false); return setErr(j.error || "Sign up failed"); }
    }
    const { error } = await sb.auth.signInWithPassword({ email, password: f.pw });
    setBusy(false);
    if (error) return setErr("Wrong email/phone or password.");
    router.push(next);
  }
  return (
    <section className="sec narrow">
      <h2>{mode === "login" ? "Login" : "Create account"}</h2>
      <form onSubmit={submit} className="form">
        {mode === "signup" && <input placeholder="Full name" value={f.name} onChange={set("name")} required />}
        <input placeholder="Email or phone number" value={f.id} onChange={set("id")} required />
        <input type="password" placeholder="Password" value={f.pw} onChange={set("pw")} required />
        {err && <p className="err">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? "..." : mode === "login" ? "Login" : "Sign up"}</button>
      </form>
      {mode === "login" && (
        <>
          <p className="mut"><a href="#" className="lnk" onClick={(e) => { e.preventDefault(); setShowReset(!showReset); setRmsg(""); }}>Forgot password? Reset by email</a></p>
          {showReset && (
            <form onSubmit={sendReset} className="form">
              <input type="email" placeholder="Your email" value={rmail} onChange={(e) => setRmail(e.target.value)} required />
              <button className="btn sm" disabled={busy}>{busy ? "..." : "Send reset link"}</button>
              {rmsg && <p className="mut">{rmsg}</p>}
            </form>
          )}
          <p className="mut">Signed up with a phone number? <a className="lnk" target="_blank" rel="noreferrer" href={`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(`Hi, I forgot my password. My account: ${f.id || "(email or phone)"}`)}`}>Message us on WhatsApp</a> and we will reset it for you.</p>
        </>
      )}
      <p className="mut">
        {mode === "login" ? "New here? " : "Have an account? "}
        <a href="#" onClick={(e) => { e.preventDefault(); setMode(mode === "login" ? "signup" : "login"); setErr(""); }} className="lnk">{mode === "login" ? "Create account" : "Login"}</a>
      </p>
    </section>
  );
}
export default function Login() { return <Suspense><Form /></Suspense>; }
