import "server-only";
import { Resend } from "resend";
import { getSettings } from "@/lib/catalog";
import { formatPrice } from "./money";
import type { OrderSummary } from "./orders";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function orderSummaryHtml(order: OrderSummary) {
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${i.quantity} × ${esc(i.title)}${i.variantLabel ? ` <small>(${esc(i.variantLabel)})</small>` : ""}</td><td align="right">${formatPrice(i.unitPrice * i.quantity)}</td></tr>`,
    )
    .join("");
  const a = order.shippingAddress;
  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="font-family:sans-serif;font-size:14px">
      ${rows}
      <tr><td style="padding-top:12px">Livraison (${esc(order.shippingMethod)})</td><td align="right" style="padding-top:12px">${formatPrice(order.totals.shipping)}</td></tr>
      ${order.totals.discount ? `<tr><td>Réduction</td><td align="right">-${formatPrice(order.totals.discount)}</td></tr>` : ""}
      <tr><td><strong>Total</strong></td><td align="right"><strong>${formatPrice(order.totals.total)}</strong></td></tr>
    </table>
    <p style="font-family:sans-serif;font-size:14px">Livraison à :<br>${[a.name, a.line1, a.line2, `${a.postalCode} ${a.city}`, a.country].filter(Boolean).map(esc).join("<br>")}</p>`;
}

/**
 * Emails de confirmation (client) + notification (boutique).
 * Sans RESEND_API_KEY, rien n'est envoyé (pratique en dev).
 */
export async function sendOrderEmails(order: OrderSummary) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.info(`[email] Resend non configuré — emails ignorés pour ${order.number}`);
    return;
  }
  const resend = new Resend(key);
  const settings = await getSettings();
  const summary = orderSummaryHtml(order);
  const owner = process.env.EMAIL_SHOP_OWNER;

  const results = await Promise.allSettled([
    order.customer.email &&
      resend.emails.send({
        from,
        to: order.customer.email,
        replyTo: owner || undefined,
        subject: `Merci pour ta commande ${order.number} ✨`,
        html: `<p style="font-family:sans-serif">Bonjour ${esc(order.customer.name)},</p>
               <p style="font-family:sans-serif">Ta commande <strong>${order.number}</strong> est bien enregistrée. Je te préviens dès qu’elle est expédiée.</p>
               ${summary}
               <p style="font-family:sans-serif">— ${esc(settings.name)}</p>`,
      }),
    owner &&
      resend.emails.send({
        from,
        to: owner,
        subject: `🛍️ Nouvelle commande ${order.number} — ${formatPrice(order.totals.total)}`,
        html: `<p style="font-family:sans-serif">${esc(order.customer.name)} (${esc(order.customer.email)})</p>${summary}
               <p style="font-family:sans-serif"><a href="https://dashboard.stripe.com/payments/${order.stripePaymentIntentId}">Voir le paiement dans Stripe</a></p>`,
      }),
  ]);
  for (const r of results) if (r.status === "rejected") console.error("[email]", r.reason);
}
