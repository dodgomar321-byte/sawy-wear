"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { sb } from "@/lib/supabase-browser";
// ONE SWITCH. "delayed" = show after the visitor has browsed a bit. "off" = never show.
const POPUP = "delayed";
const AFTER_SECONDS = 30; // time on site
const AFTER_PAGES = 3;    // or this many pages viewed
const SKIP = ["/login", "/checkout", "/cart", "/admin", "/thank-you", "/account"];
export default function SignupPrompt() {
  const path = usePathname();
  const [show, setShow] = useState(false), [user, setUser] = useState(undefined);
  const skip = SKIP.some((p) => path.startsWith(p));
  const timer = useRef(null);
  useEffect(() => { sb.auth.getSession().then(({ data }) => setUser(data.session?.user || null)); }, []);
  useEffect(() => {
    if (POPUP === "off" || user !== null || skip) return;
    if (sessionStorage.getItem("sawy-prompt-done")) return;
    const pages = Number(sessionStorage.getItem("sawy-pages") || 0) + 1;
    sessionStorage.setItem("sawy-pages", String(pages));
    if (pages >= AFTER_PAGES) { setShow(true); return; }
    if (!sessionStorage.getItem("sawy-start")) sessionStorage.setItem("sawy-start", String(Date.now()));
    const left = Math.max(1000, AFTER_SECONDS * 1000 - (Date.now() - Number(sessionStorage.getItem("sawy-start"))));
    timer.current = setTimeout(() => setShow(true), left);
    return () => clearTimeout(timer.current);
  }, [path, user, skip]);
  function close() { sessionStorage.setItem("sawy-prompt-done", "1"); setShow(false); }
  if (!show || skip || POPUP === "off") return null;
  return (
    <div className="pop-bg" onClick={close}>
      <div className="pop" role="dialog" aria-label="Create an account" onClick={(e) => e.stopPropagation()}>
        <button className="pop-x" onClick={close} aria-label="Close">×</button>
        <h3>Create your account</h3>
        <p>Sign in to track your orders and check out faster next time.</p>
        <Link href="/login" className="btn" onClick={close}>Sign in / Create account</Link>
        <button className="pop-no" onClick={close}>No thanks</button>
      </div>
    </div>
  );
}
