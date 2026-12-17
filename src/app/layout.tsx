import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import BottomNav from "@/components/BottomNav";
import CookieConsent from "@/components/CookieConsent";
import GlobalMotionSystem from "@/components/GlobalMotionSystem";
import OfflineBanner from "@/components/OfflineBanner";
import StudioOnboardingModal from "@/components/StudioOnboardingModal";
import ToastHost from "@/components/ToastHost";
import "./globals.css";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://makersark.in";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-fallback-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "MakersArk | Handcrafted Art Supplies & DIY Kits India",
    template: "%s | MakersArk",
  },
  description:
    "Shop handcrafted solid teak frames, gouache & craft supplies, DIY kits, and step-by-step maker tutorials from our Kannur studio, shipping across India.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "MakersArk",
    title: "MakersArk | Handcrafted Art Supplies & DIY Kits India",
    description:
      "Handcrafted teak frames, art & craft supplies, DIY kits, and tutorials from Kannur, Kerala.",
    images: [{ url: "/icon.png", width: 512, height: 512, alt: "MakersArk Studio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "MakersArk | Handcrafted Art Supplies & DIY Kits India",
    description:
      "Handcrafted teak frames, art & craft supplies, DIY kits, and tutorials from Kannur, Kerala.",
    images: ["/icon.png"],
  },
  keywords: [
    "MAKERS ARK",
    "MakersArk",
    "Art and craft supplies India",
    "DIY craft kits",
    "Solid teak frames Kannur",
    "Handmade stationery India",
  ],
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "MakersArk",
        url: SITE_URL,
        logo: `${SITE_URL}/icon.png`,
        email: "makersark.in@gmail.com",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Kannur",
          addressRegion: "Kerala",
          addressCountry: "IN",
        },
      },
      {
        "@type": "WebSite",
        name: "MakersArk",
        url: SITE_URL,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/shop?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`h-full antialiased ${montserrat.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col bg-[#F2E8DA] text-[#3B2418] font-sans selection:bg-[#8EC5FF] selection:text-[#3B2418]"
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#3B2418] focus:text-white focus:text-xs focus:font-extrabold focus:uppercase focus:tracking-wider"
        >
          Skip to main content
        </a>
        <OfflineBanner />
        <GlobalMotionSystem />
        {children}
        <ToastHost />
        <CookieConsent />
        <StudioOnboardingModal />
        <BottomNav />
      </body>
    </html>
  );
}
