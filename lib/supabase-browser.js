import { createClient } from "@supabase/supabase-js";
export const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);
// Phone numbers log in through a hidden email made from the number.
export function toEmail(id) {
  const v = id.trim();
  if (v.includes("@")) return v.toLowerCase();
  return v.replace(/\D/g, "") + "@phone.sawywear.app";
}
export const isPhone = (id) => !id.includes("@");
