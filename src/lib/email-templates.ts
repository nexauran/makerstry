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
  subtitle,
  bodyHtml,
  ctaLabel,
  ctaHref,
  footerNote,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaHref?: string;
  footerNote?: string;
}): string {
  const safeEyebrow = escapeHtml(eyebrow);
  const safeTitle = escapeHtml(title);
  const safeSubtitle = subtitle ? escapeHtml(subtitle) : "";
  const safeFooter = escapeHtml(
    footerNote ||
      "MakersArk Studio · Kannur, Kerala · Honest Pigments, Archival Paper & Craft Kits"
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#EFE6D8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#3B2418;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#EFE6D8;padding:36px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FBF8F4;border-radius:28px;overflow:hidden;border:1px solid #E2D5C3;box-shadow:0 24px 60px rgba(59,36,24,0.12);">
          <!-- Top Atelier Ribbon -->
          <tr>
            <td style="background-color:#2B1910;padding:12px 34px;border-bottom:1px solid rgba(255,255,255,0.08);">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="font-size:10px;font-weight:800;letter-spacing:0.28em;text-transform:uppercase;color:#8EC5FF;">
                    MAKERSARK STUDIO
                  </td>
                  <td align="right" style="font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:rgba(251,248,244,0.6);">
                    KANNUR · EST. 2025
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Editorial Espresso Hero -->
          <tr>
            <td style="background:linear-gradient(135deg,#3B2418 0%,#2A1810 100%);padding:32px 34px 30px;border-bottom:3px solid #8EC5FF;">
              <div style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:rgba(142,197,255,0.14);border:1px solid rgba(142,197,255,0.35);font-size:10px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:#8EC5FF;margin-bottom:12px;">
                ${safeEyebrow}
              </div>
              <h1 style="margin:0;font-size:26px;line-height:1.18;font-weight:900;color:#FFFFFF;letter-spacing:-0.02em;text-transform:uppercase;">
                ${safeTitle}
              </h1>
              ${
                safeSubtitle
                  ? `<p style="margin:10px 0 0;font-size:13px;line-height:1.55;color:rgba(251,248,244,0.78);">${safeSubtitle}</p>`
                  : ""
              }
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding:32px 34px;font-size:14px;line-height:1.7;color:#3B2418;">
              ${bodyHtml}
              ${
                ctaLabel && ctaHref
                  ? `<div style="margin-top:28px;">
                      <a href="${ctaHref}" style="display:inline-block;background-color:#3B2418;color:#FFFFFF;text-decoration:none;font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;padding:14px 28px;border-radius:999px;border:1px solid #3B2418;">
                        ${escapeHtml(ctaLabel)} →
                      </a>
                    </div>`
                  : ""
              }
            </td>
          </tr>

          <!-- Signature Footer -->
          <tr>
            <td style="background-color:#F3E9DA;padding:22px 34px;border-top:1px solid #E2D5C3;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#3B2418;margin-bottom:4px;">
                MAKERSARK ATELIER
              </div>
              <div style="font-size:11px;line-height:1.5;color:#6E5649;">
                ${safeFooter}
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildWelcomeEmail(name: string): string {
  const safeName = escapeHtml(name || "Maker");
  return wrapEmailLayout({
    eyebrow: "Studio Membership",
    title: `Welcome to MakersArk, ${safeName}.`,
    subtitle: "Your creative workbench is ready—from curated supplies to guided DIY tutorials.",
    bodyHtml: `
      <p style="margin:0 0 16px;">Hi <strong>${safeName}</strong>,</p>
      <p style="margin:0 0 20px;">
        We're delighted to welcome you to <strong>MakersArk</strong>. Your account is now active—you can save project moodboards, collect supplies in your wishlist, and track every parcel from our Kannur studio.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFFFFF;border:1px solid #E6DAC8;border-radius:18px;padding:18px 20px;">
        <tr>
          <td style="font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#2C5F8D;padding-bottom:10px;">
            Inside Your Studio Account
          </td>
        </tr>
        <tr>
          <td style="font-size:13px;color:#5A4336;line-height:1.8;">
            • <strong>Shop Curated Supplies</strong> — Gouache pigments, archival paper &amp; solid teak frames.<br/>
            • <strong>Discover Moodboards</strong> — Watch studio reels &amp; follow step-by-step project guides.<br/>
            • <strong>Fast Pan-India Delivery</strong> — Free shipping on orders ₹999+.
          </td>
        </tr>
      </table>
    `,
    ctaLabel: "Explore Studio Shop",
    ctaHref: "https://makersark.in/shop",
  });
}

export function buildPasswordResetOtpEmail(otp: string): string {
  const safeOtp = escapeHtml(otp);
  return wrapEmailLayout({
    eyebrow: "Account Security",
    title: "Your Password Reset Code.",
    subtitle: "Use the one-time verification code below to set a new password.",
    bodyHtml: `
      <p style="margin:0 0 18px;">
        We received a request to reset the password for your <strong>MakersArk</strong> account. Enter this 6-digit verification code on the reset screen:
      </p>
      <div style="margin:22px 0;padding:22px;border-radius:20px;background-color:#FFFFFF;border:2px dashed #CBB9A1;text-align:center;">
        <div style="font-size:10px;font-weight:800;letter-spacing:0.22em;text-transform:uppercase;color:#8E7364;margin-bottom:8px;">
          6-Digit Verification OTP
        </div>
        <div style="font-size:34px;font-weight:900;letter-spacing:0.28em;color:#3B2418;font-family:'SF Mono',Menlo,Consolas,monospace;">
          ${safeOtp}
        </div>
        <div style="font-size:11px;color:#6E5649;margin-top:10px;">
          Expires in <strong>10 minutes</strong> · Do not share this code with anyone
        </div>
      </div>
      <p style="margin:0;font-size:12px;color:#6E5649;">
        If you didn't request a password reset, you can safely ignore this email—your account remains secure.
      </p>
    `,
  });
}

export function buildNewsletterEmail(): string {
  return wrapEmailLayout({
    eyebrow: "Studio Dispatch",
    title: "You're on the Studio List.",
    subtitle: "Fresh moodboards, seasonal craft drops, and studio notes—delivered lightly.",
    bodyHtml: `
      <p style="margin:0 0 16px;">Thank you for subscribing to <strong>Letters from the Ark</strong>.</p>
      <p style="margin:0 0 20px;">
        Expect first access to small-batch pigment releases, guided weekend DIY kits, and behind-the-scenes stories from our studio in Kannur.
      </p>
      <div style="padding:16px 20px;border-radius:18px;background-color:#FFFFFF;border:1px solid #E6DAC8;font-size:13px;color:#5A4336;">
        <strong>Studio Tip:</strong> Visit our <em>Discover</em> page anytime to watch step-by-step project reels and add every required supply to your cart in one click.
      </div>
    `,
    ctaLabel: "Browse Discover Ideas",
    ctaHref: "https://makersark.in/discover",
  });
}

export function buildContactAdminEmail(payload: {
  topic: string;
  name: string;
  email: string;
  orderId?: string;
  message: string;
}): string {
  return wrapEmailLayout({
    eyebrow: `Concierge · ${payload.topic}`,
    title: `New Message from ${payload.name}`,
    subtitle: "Submitted via MakersArk Contact Desk",
    bodyHtml: `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFFFFF;border:1px solid #E6DAC8;border-radius:18px;padding:18px 20px;margin-bottom:18px;">
        <tr>
          <td style="padding:5px 0;font-size:13px;"><strong>Sender:</strong> ${escapeHtml(payload.name)}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;font-size:13px;"><strong>Email:</strong> ${escapeHtml(payload.email)}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;font-size:13px;"><strong>Topic:</strong> ${escapeHtml(payload.topic)}</td>
        </tr>
        ${
          payload.orderId
            ? `<tr><td style="padding:5px 0;font-size:13px;"><strong>Order ID:</strong> ${escapeHtml(payload.orderId)}</td></tr>`
            : ""
        }
      </table>
      <div style="padding:18px 20px;border-radius:18px;background-color:#FFFFFF;border-left:4px solid #8EC5FF;border-top:1px solid #E6DAC8;border-right:1px solid #E6DAC8;border-bottom:1px solid #E6DAC8;white-space:pre-wrap;font-size:13px;line-height:1.65;">
        ${escapeHtml(payload.message)}
      </div>
    `,
    footerNote: "Reply directly to this email to respond to the customer.",
  });
}

export function buildCreatorAdminEmail(payload: {
  specialty: string;
  name: string;
  email: string;
  handle: string;
  pitch?: string;
}): string {
  return wrapEmailLayout({
    eyebrow: `Creator Application · ${payload.specialty}`,
    title: `${payload.name} Applied to Join`,
    subtitle: "Review this application in your /admin/creators workspace.",
    bodyHtml: `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFFFFF;border:1px solid #E6DAC8;border-radius:18px;padding:18px 20px;margin-bottom:16px;">
        <tr><td style="padding:5px 0;font-size:13px;"><strong>Applicant:</strong> ${escapeHtml(payload.name)}</td></tr>
        <tr><td style="padding:5px 0;font-size:13px;"><strong>Email:</strong> ${escapeHtml(payload.email)}</td></tr>
        <tr><td style="padding:5px 0;font-size:13px;"><strong>Handle / Portfolio:</strong> ${escapeHtml(payload.handle)}</td></tr>
        <tr><td style="padding:5px 0;font-size:13px;"><strong>Craft Specialty:</strong> ${escapeHtml(payload.specialty)}</td></tr>
      </table>
      ${
        payload.pitch
          ? `<div style="padding:18px 20px;border-radius:18px;background-color:#FFFFFF;border:1px solid #E6DAC8;white-space:pre-wrap;font-size:13px;"><strong>Pitch:</strong><br/>${escapeHtml(payload.pitch)}</div>`
          : ""
      }
    `,
    ctaLabel: "Review in Admin",
    ctaHref: "https://makersark.in/admin/creators",
  });
}

function renderOrderItemsTable(
  items: OrderItemLine[] | undefined,
  total: number
): string {
  const rows =
    items && items.length > 0
      ? items
          .map(
            (item) => `
          <tr>
            <td style="padding:12px 0;border-bottom:1px solid #EFE6D8;font-size:13px;color:#3B2418;">
              <strong>${escapeHtml(item.title)}</strong>
              <span style="color:#8E7364;font-size:12px;"> × ${item.qty}</span>
            </td>
            <td align="right" style="padding:12px 0;border-bottom:1px solid #EFE6D8;font-size:13px;font-weight:700;color:#3B2418;">
              ₹${(item.price * item.qty).toLocaleString("en-IN")}
            </td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="2" style="padding:10px 0;font-size:13px;color:#6E5649;">Studio Order Items</td></tr>`;

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFFFFF;border:1px solid #E6DAC8;border-radius:18px;padding:8px 20px 14px;margin:20px 0;">
      ${rows}
      <tr>
        <td style="padding:16px 0 4px;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.14em;color:#6E5649;">
          Order Total
        </td>
        <td align="right" style="padding:16px 0 4px;font-size:18px;font-weight:900;color:#3B2418;">
          ₹${total.toLocaleString("en-IN")}
        </td>
      </tr>
    </table>
  `;
}

export function buildOrderCustomerEmail(payload: {
  orderCode: string;
  name?: string;
  total: number;
  items?: OrderItemLine[];
}): string {
  const safeName = escapeHtml(payload.name || "Maker");
  const safeCode = escapeHtml(payload.orderCode);
  return wrapEmailLayout({
    eyebrow: `Order Confirmed · ${safeCode}`,
    title: `Thank you, ${safeName}.`,
    subtitle: "We've received your order and our studio team is packing it with care.",
    bodyHtml: `
      <p style="margin:0 0 10px;">
        Your order <strong>${safeCode}</strong> is confirmed. Below is your studio receipt:
      </p>
      ${renderOrderItemsTable(payload.items, payload.total)}
      <p style="margin:0;font-size:12px;color:#6E5649;">
        <strong>What happens next:</strong> Once our studio verifies stock availability, you&apos;ll receive a WhatsApp message to confirm your order and receive your selected payment link or dispatch update.
      </p>
    `,
    ctaLabel: "Track Your Order",
    ctaHref: "https://makersark.in/my-order",
  });
}

export function buildOrderAdminEmail(payload: {
  orderCode: string;
  name?: string;
  email?: string;
  total: number;
  items?: OrderItemLine[];
}): string {
  const safeCode = escapeHtml(payload.orderCode);
  return wrapEmailLayout({
    eyebrow: `New Order Alert · ${safeCode}`,
    title: `New Order ₹${payload.total.toLocaleString("en-IN")}`,
    subtitle: "Action required: pack and update fulfillment status in /admin/orders.",
    bodyHtml: `
      <div style="background-color:#FFFFFF;border:1px solid #E6DAC8;border-radius:18px;padding:16px 20px;font-size:13px;">
        <div><strong>Order Number:</strong> ${safeCode}</div>
        <div style="margin-top:4px;"><strong>Customer:</strong> ${escapeHtml(payload.name || "Guest Maker")}</div>
        ${
          payload.email
            ? `<div style="margin-top:4px;"><strong>Email:</strong> ${escapeHtml(payload.email)}</div>`
            : ""
        }
      </div>
      ${renderOrderItemsTable(payload.items, payload.total)}
    `,
    ctaLabel: "Manage Order in Admin",
    ctaHref: "https://makersark.in/admin/orders",
    footerNote: "MakersArk Admin Order Dispatch Notification",
  });
}
