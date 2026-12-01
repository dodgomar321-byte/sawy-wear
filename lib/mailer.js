import nodemailer from "nodemailer";
import { BRAND } from "./config";
// Sends the order confirmation from Gmail. If GMAIL_USER / GMAIL_APP_PASSWORD are empty, it does nothing.
export async function sendOrderEmail(order, items, govName) {
  const user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass || !order.email) return { skipped: true };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (n) => "LE " + Number(n).toLocaleString("en-US");
  const rows = items.map((i) => `<tr><td style="padding:6px 0">${esc(i.name)}<br><small style="color:#777">${esc(i.color || "")} ${esc(i.size)} x ${i.qty}</small></td><td align="right">${money(i.price * i.qty)}</td></tr>`).join("");
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#151515">
  <h2 style="letter-spacing:.1em">${esc(BRAND.name)}</h2>
  <p>Hi ${esc(order.first_name)}, thank you for your order!</p>
  <p><b>Order #${order.id.slice(0, 8).toUpperCase()}</b></p>
  <table width="100%" style="border-top:1px solid #ddd;border-bottom:1px solid #ddd">${rows}</table>
  <p>Subtotal: ${money(order.subtotal)}<br>${order.discount > 0 ? `Discount: -${money(order.discount)}<br>` : ""}Shipping: ${money(order.shipping)}<br><b>Total to pay on delivery: ${money(order.total)}</b></p>
  <p>Delivery to: ${esc(order.address)}, ${esc(order.area)}, ${esc(govName)}<br>Phone: ${esc(order.phone)}</p>
  <p>Payment: Cash on delivery. Delivery in 1-3 working days. We will call you to confirm.</p></div>`;
  const t = nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
  await t.sendMail({ from: `"${BRAND.name}" <${user}>`, to: order.email, subject: `Your ${BRAND.name} order #${order.id.slice(0, 8).toUpperCase()}`, html });
  return { sent: true };
}
