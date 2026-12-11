type OrderItemLine = {
  title: string;
  qty: number;
  price: number;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrapEmailLayout({
  eyebrow,
  title,
  bodyHtml,
  ctaLabel,
  ctaHref,
  footerNote,
}: {
  eyebrow: string;
  title: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaHref?: string;
  footerNote?: string;
}): string {
  const safeEyebrow = escapeHtml(eyebrow);
  const safeTitle = escapeHtml(title);
  const safeFooter = escapeHtml(
    footerNote || "MakersArk Studio · Kannur, Kerala · Curated Craft Supplies"
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#F2E8DA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#3B2418;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F2E8DA;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#FBF8F4;border-radius:24px;overflow:hidden;border:1px solid rgba(59,36,24,0.12);">
          <!-- Espresso Header -->
          <tr>
            <td style="background-color:#3B2418;padding:28px 32px;border-bottom:3px solid #8EC5FF;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:#8EC5FF;margin-bottom:8px;">
                MAKERSARK STUDIO
              </div>
              <div style="font-size:10px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:rgba(251,248,244,0.7);margin-bottom:6px;">
                ${safeEyebrow}
              </div>
              <h1 style="margin:0;font-size:24px;line-height:1.2;font-weight:900;color:#FFFFFF;text-transform:uppercase;letter-spacing:-0.01em;">
                ${safeTitle}
              </h1>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:28px 32px;font-size:14px;line-height:1.65;color:#3B2418;">
              ${bodyHtml}
              ${
                ctaLabel && ctaHref
                  ? `<div style="margin-top:26px;">
                      <a href="${ctaHref}" style="display:inline-block;background-color:#3B2418;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;padding:13px 26px;border-radius:999px;">
                        ${escapeHtml(ctaLabel)}
                      </a>
                    </div>`
                  : ""
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#F2E8DA;padding:18px 32px;border-top:1px solid rgba(59,36,24,0.1);font-size:11px;color:rgba(59,36,24,0.68);">
              ${safeFooter}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildWelcomeEmail(name: string) {
  const safeName = escapeHtml(name || "Maker");
  return wrapEmailLayout({
    eyebrow: "Welcome to the Atelier",
    title: "Your Creative Table Is Ready",
    bodyHtml: `
      <p style="margin:0 0 14px;">Hi <strong>${safeName}</strong>,</p>
      <p style="margin:0 0 14px;">
        Welcome to <strong>MakersArk</strong>! We’re thrilled to have you at the studio table.
      </p>
      <div style="background-color:#FFFFFF;border:1px solid rgba(59,36,24,0.1);border-radius:16px;padding:16px 18px;margin:18px 0;">
        <div style="font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#2B7EA8;margin-bottom:8px;">
          What You Can Do Now
        </div>
        <ul style="margin:0;padding-left:18px;color:#3B2418;">
          <li style="margin-bottom:6px;">Pin tactile moodboards &amp; watch tutorials in <strong>Discover</strong></li>
          <li style="margin-bottom:6px;">Save pigments, 180 GSM paper &amp; teak frames to your <strong>Wishlist</strong></li>
          <li>Track your Kannur studio dispatches in <strong>My Orders</strong></li>
        </ul>
      </div>
    `,
    ctaLabel: "Explore the Shop",
    ctaHref: "https://makersark.in/shop",
  });
}

export function buildNewsletterEmail() {
  return wrapEmailLayout({
    eyebrow: "Studio Dispatch",
    title: "Letters from the Ark",
    bodyHtml: `
      <p style="margin:0 0 14px;">Hi Maker,</p>
      <p style="margin:0 0 14px;">
        Thank you for subscribing to <strong>Letters from the Ark</strong>.
      </p>
      <p style="margin:0;">
        You’ll receive early notes on small-batch pigment drops, 180 GSM archival paper restocks, and fresh Maker Spotlight craft guides from our Kannur studio.
      </p>
    `,
    ctaLabel: "Discover Fresh Moodboards",
    ctaHref: "https://makersark.in/discover",
  });
}

export function buildOrderCustomerEmail({
  orderCode,
  name,
  total,
  items,
}: {
  orderCode: string;
  name?: string;
  total: number;
  items?: OrderItemLine[];
}) {
  const safeName = escapeHtml(name || "Maker");
  const safeCode = escapeHtml(orderCode);
  const rowsHtml =
    items && items.length > 0
      ? items
          .map(
            (item) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid rgba(59,36,24,0.08);font-weight:700;">
            ${escapeHtml(item.title)}
            <div style="font-size:11px;font-weight:600;color:rgba(59,36,24,0.6);">Qty ${item.qty}</div>
          </td>
          <td align="right" style="padding:10px 0;border-bottom:1px solid rgba(59,36,24,0.08);font-weight:800;white-space:nowrap;">
            ₹${item.price * item.qty}
          </td>
        </tr>`
          )
          .join("")
      : "";

  return wrapEmailLayout({
    eyebrow: `Order #${safeCode}`,
    title: "Order Confirmed",
    bodyHtml: `
      <p style="margin:0 0 14px;">Hi <strong>${safeName}</strong>,</p>
      <p style="margin:0 0 18px;">
        Thank you for crafting with <strong>MakersArk</strong>! We’ve received your order and are preparing your studio supplies in Kannur.
      </p>
      <div style="background-color:#FFFFFF;border:1px solid rgba(59,36,24,0.1);border-radius:16px;padding:16px 18px;">
        <div style="font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#2B7EA8;margin-bottom:8px;">
          Order Summary · #${safeCode}
        </div>
        ${
          rowsHtml
            ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;">${rowsHtml}</table>`
            : ""
        }
        <div style="margin-top:14px;padding-top:12px;border-top:2px solid #3B2418;display:flex;justify-content:space-between;font-size:15px;font-weight:900;">
          <span>Total Amount: </span>
          <span>₹${total}</span>
        </div>
      </div>
    `,
    ctaLabel: "Track Your Order",
    ctaHref: "https://makersark.in/my-order",
  });
}

export function buildOrderAdminEmail({
  orderCode,
  name,
  email,
  total,
  items,
}: {
  orderCode: string;
  name?: string;
  email?: string;
  total: number;
  items?: OrderItemLine[];
}) {
  const safeCode = escapeHtml(orderCode);
  const safeName = escapeHtml(name || "Guest");
  const safeEmail = escapeHtml(email || "Not provided");
  const rowsHtml =
    items && items.length > 0
      ? items
          .map(
            (item) => `
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid rgba(59,36,24,0.08);font-weight:700;">
            ${escapeHtml(item.title)} (×${item.qty})
          </td>
          <td align="right" style="padding:8px 0;border-bottom:1px solid rgba(59,36,24,0.08);font-weight:800;">
            ₹${item.price * item.qty}
          </td>
        </tr>`
          )
          .join("")
      : "";

  return wrapEmailLayout({
    eyebrow: "Admin Dispatch Alert",
    title: `New Order #${safeCode}`,
    bodyHtml: `
      <div style="background-color:#FFFFFF;border:1px solid rgba(59,36,24,0.1);border-radius:16px;padding:16px 18px;margin-bottom:16px;">
        <p style="margin:0 0 6px;"><strong>Customer:</strong> ${safeName}</p>
        <p style="margin:0 0 6px;"><strong>Email:</strong> ${safeEmail}</p>
        <p style="margin:0;"><strong>Total:</strong> ₹${total}</p>
      </div>
      ${
        rowsHtml
          ? `<div style="background-color:#FFFFFF;border:1px solid rgba(59,36,24,0.1);border-radius:16px;padding:16px 18px;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#2B7EA8;margin-bottom:8px;">Items Ordered</div>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;">${rowsHtml}</table>
            </div>`
          : ""
      }
    `,
    footerNote: "MakersArk Studio Admin · Automated Order Notification",
  });
}

export function buildContactAdminEmail({
  topic,
  name,
  email,
  orderId,
  message,
}: {
  topic: string;
  name: string;
  email: string;
  orderId?: string;
  message: string;
}) {
  return wrapEmailLayout({
    eyebrow: `Concierge · ${topic}`,
    title: `Inquiry from ${name}`,
    bodyHtml: `
      <div style="background-color:#FFFFFF;border:1px solid rgba(59,36,24,0.1);border-radius:16px;padding:16px 18px;margin-bottom:16px;">
        <p style="margin:0 0 6px;"><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p style="margin:0 0 6px;"><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p style="margin:0 0 6px;"><strong>Topic:</strong> ${escapeHtml(topic)}</p>
        ${orderId ? `<p style="margin:0;"><strong>Order ID:</strong> ${escapeHtml(orderId)}</p>` : ""}
      </div>
      <div style="background-color:#FFFFFF;border-left:4px solid #8EC5FF;border-radius:12px;padding:14px 18px;white-space:pre-wrap;">
        ${escapeHtml(message)}
      </div>
    `,
    footerNote: "MakersArk Studio Concierge · Reply directly to respond",
  });
}

export function buildCreatorAdminEmail({
  specialty,
  name,
  email,
  handle,
  pitch,
}: {
  specialty: string;
  name: string;
  email: string;
  handle: string;
  pitch?: string;
}) {
  return wrapEmailLayout({
    eyebrow: `Creator Collective · ${specialty}`,
    title: `New Application: ${name}`,
    bodyHtml: `
      <div style="background-color:#FFFFFF;border:1px solid rgba(59,36,24,0.1);border-radius:16px;padding:16px 18px;margin-bottom:16px;">
        <p style="margin:0 0 6px;"><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p style="margin:0 0 6px;"><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p style="margin:0 0 6px;"><strong>Handle / Link:</strong> ${escapeHtml(handle)}</p>
        <p style="margin:0;"><strong>Specialty:</strong> ${escapeHtml(specialty)}</p>
      </div>
      ${
        pitch
          ? `<div style="background-color:#FFFFFF;border-left:4px solid #8EC5FF;border-radius:12px;padding:14px 18px;white-space:pre-wrap;">
              ${escapeHtml(pitch)}
            </div>`
          : ""
      }
    `,
    footerNote: "MakersArk Creator Collective · Automated Application Alert",
  });
}
