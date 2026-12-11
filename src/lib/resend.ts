import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;

export const resend = resendApiKey ? new Resend(resendApiKey) : null;

export const RESEND_FROM =
  process.env.RESEND_FROM_EMAIL || "MAKERS ARK <hello@makersark.in>";

export const EMAIL_SENDERS = {
  welcome:
    process.env.RESEND_FROM_WELCOME || "MAKERS ARK <welcome@makersark.in>",
  order:
    process.env.RESEND_FROM_ORDERS || "MAKERS ARK Orders <orders@makersark.in>",
  newsletter:
    process.env.RESEND_FROM_NEWSLETTER ||
    "MAKERS ARK Dispatch <dispatch@makersark.in>",
  contact:
    process.env.RESEND_FROM_CONTACT ||
    "MAKERS ARK Concierge <hello@makersark.in>",
  creator:
    process.env.RESEND_FROM_CREATORS ||
    "MAKERS ARK Creators <creators@makersark.in>",
} as const;

export const STUDIO_INBOX =
  process.env.RESEND_NOTIFY_TO ||
  process.env.MAKERSARK_STUDIO_EMAIL ||
  "makersark.in@gmail.com";
