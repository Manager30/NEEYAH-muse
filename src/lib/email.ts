import nodemailer from "nodemailer";

type EmailMessage = { to: string; subject: string; html: string };

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

// NEW: one place for the site URL, so links never silently point at localhost in production
function siteUrl() {
  return (process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

async function sendEmail(message: EmailMessage) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!from) {
    console.error("Transactional email NOT sent: EMAIL_FROM is not configured.");
    return false;
  }

  if (apiKey) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [message.to], subject: message.subject, html: message.html }),
        cache: "no-store",
        signal: AbortSignal.timeout(8_000),
      });
      if (!response.ok) {
        // NEW: log Resend's own explanation (unverified domain, sandbox, quota, ...)
        const detail = await response.text().catch(() => "");
        console.error("Transactional email provider rejected a message.", {
          status: response.status,
          detail: detail.slice(0, 400),
        });
        return false;
      }
      return true;
    } catch (error) {
      console.error("Transactional email delivery failed:", error);
      return false;
    }
  }

  const smtpUser = process.env.SMTP_USER;
  const smtpPassword = process.env.SMTP_APP_PASSWORD;
  if (!smtpUser || !smtpPassword) {
    console.error("Transactional email NOT sent: configure RESEND_API_KEY, or SMTP_USER and SMTP_APP_PASSWORD.");
    return false;
  }

  try {
    const port = Number(process.env.SMTP_PORT || 465);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: { user: smtpUser, pass: smtpPassword },
      connectionTimeout: 8_000,
      greetingTimeout: 8_000,
      socketTimeout: 8_000,
    });
    await transporter.sendMail({ from, to: message.to, subject: message.subject, html: message.html });
    return true;
  } catch (error) {
    console.error("Transactional email delivery failed:", error);
    return false;
  }
}

function emailShell(content: string) {
  return `<!doctype html><html><body style="margin:0;background:#f5f1e9;padding:32px 12px;font-family:Arial,sans-serif;color:#17251e"><div style="max-width:600px;margin:0 auto;background:#fffdf8;border:1px solid #e6e1d7;border-radius:24px;overflow:hidden"><div style="background:#173a2a;color:#fff;padding:28px 32px"><p style="margin:0;color:#e4c5a5;letter-spacing:3px;font-size:11px;font-weight:bold">NEEYAH MUSE</p></div><div style="padding:32px">${content}<p style="margin:32px 0 0;border-top:1px solid #e6e1d7;padding-top:20px;color:#69756d;font-size:12px">Thoughtfully chosen. Made to be yours.</p></div></div></body></html>`;
}

export async function sendWelcomeEmail(input: { to: string; name: string }) {
  const name = escapeHtml(input.name);
  return sendEmail({
    to: input.to,
    subject: "Welcome to NEEYAH Muse",
    html: emailShell(`<h1 style="font-size:28px">Welcome, ${name}.</h1><p style="font-size:16px;line-height:1.7;color:#526057">We’re delighted you’re here. Your NEEYAH Muse account is ready, and a thoughtful edit of fashion and everyday pieces is waiting for you.</p><a href="${escapeHtml(siteUrl())}/dashboard" style="display:inline-block;margin-top:16px;border-radius:999px;background:#173a2a;padding:14px 22px;color:#fff;text-decoration:none;font-weight:bold">Visit your account</a>`),
  });
}

export async function sendOrderStatusEmail(input: {
  to: string;
  name?: string;
  orderId: string;
  status: string;
  trackingNumber?: string;
  trackingUrl?: string;
  trackingAccessUrl?: string;
  cancellationReason?: string;
  total?: number;
  items?: Array<{ name: string; price: number; quantity: number }>;
}) {
  const statusContent: Record<string, { subject: string; heading: string; text: string }> = {
    processing: { subject: "Payment confirmed — your NEEYAH Muse receipt", heading: "Your order is confirmed.", text: "Your payment is confirmed and our team is carefully preparing your pieces." },
    shipped: { subject: "Your NEEYAH Muse order has shipped", heading: "Your order is on its way.", text: "Your parcel has been dispatched. Use the tracking details below to follow its journey." },
    out_for_delivery: { subject: "Your order is out for delivery", heading: "Your delivery is close.", text: "Your parcel is out for delivery. Keep your tracking details handy." },
    delivered: { subject: "Your order has been delivered", heading: "Your NEEYAH Muse order arrived.", text: "We hope your new pieces feel like you. Thank you for shopping with us." },
    cancelled: { subject: "An update about your order", heading: "Your order was cancelled.", text: "We’re sorry this order could not be completed. If a payment was captured, contact our team with your order reference so we can review it." },
  };
  const content = statusContent[input.status];
  if (!content) return false;

  const recipient = input.name ? ` ${escapeHtml(input.name)}` : "";
  const orderLink = `${escapeHtml(siteUrl())}/orders/${encodeURIComponent(input.orderId)}`;
  const secureOrderLink = input.trackingAccessUrl ? escapeHtml(input.trackingAccessUrl) : orderLink;
  const tracking = input.trackingUrl
    ? `<p><a href="${escapeHtml(input.trackingUrl)}" style="color:#173a2a;font-weight:bold">Track your shipment</a></p>`
    : "";
  const trackingNumber = input.trackingNumber ? `<p>Tracking number: <strong>${escapeHtml(input.trackingNumber)}</strong></p>` : "";
  const reason = input.cancellationReason ? `<p>Reason: ${escapeHtml(input.cancellationReason)}</p>` : "";
  const money = (amount: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
  const receiptItems = input.items?.length
    ? `<div style="margin:20px 0;border-top:1px solid #e6e1d7;padding-top:12px"><h2 style="font-size:15px">Order items</h2>${input.items.map((item) => `<p style="margin:8px 0;color:#526057">${escapeHtml(item.name)} × ${item.quantity} <strong style="float:right;color:#17251e">${money(item.price * item.quantity)}</strong></p>`).join("")}</div>`
    : "";
  const total = typeof input.total === "number" ? `<p style="border-top:1px solid #e6e1d7;padding-top:14px;font-size:16px">Total paid: <strong>${money(input.total)}</strong></p>` : "";

  return sendEmail({
    to: input.to,
    subject: content.subject,
    html: emailShell(`<p style="color:#8b5a36">Hello${recipient},</p><h1 style="font-size:26px">${content.heading}</h1><p style="font-size:16px;line-height:1.7;color:#526057">${content.text}</p><p>Order reference: <strong>#${escapeHtml(input.orderId.slice(-8).toUpperCase())}</strong></p>${receiptItems}${total}${trackingNumber}${tracking}${reason}<a href="${secureOrderLink}" style="display:inline-block;margin-top:12px;color:#173a2a;font-weight:bold">View order details</a><p style="color:#778078;font-size:12px">This secure tracking link expires in 24 hours and can be used once.</p>`),
  });
}

export async function sendAdminAccessAlert(input: { email: string; name: string }) {
  const alertRecipient = process.env.ADMIN_ALERT_EMAIL;
  if (!alertRecipient) {
    console.info("Admin security email skipped: configure ADMIN_ALERT_EMAIL.");
    return false;
  }
  const name = escapeHtml(input.name);
  const email = escapeHtml(input.email);
  return sendEmail({
    to: alertRecipient,
    subject: "NEEYAH Muse security alert: admin access created",
    html: emailShell(`<h1 style="font-size:26px">New Control Room access created</h1><p style="font-size:16px;line-height:1.7;color:#526057">An administrator account was created for <strong>${name}</strong> (${email}). If you did not authorize this, immediately disable admin registration, rotate ADMIN_SECRET_KEY, and review the administrators collection.</p><p style="font-size:12px;color:#778078">This alert was generated by the NEEYAH Muse admin registration flow.</p>`),
  });
}