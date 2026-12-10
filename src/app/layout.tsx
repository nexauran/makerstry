import type { Metadata } from "next";
import BottomNav from "@/components/BottomNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "MAKERS ARK | The Creative Ecosystem",
  description:
    "MAKERS ARK is a creative ecosystem bringing together art & craft supplies, frames, DIY kits, stationery, tutorials, and a community for makers across India.",
  keywords: [
    "MAKERS ARK",
    "The Creative Ecosystem",
    "Custom prints",
    "Art and craft supplies",
    "DIY essentials",
    "Creative goods",
    "Online shopping India",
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
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body
        className="min-h-full flex flex-col bg-[#F2E8DA] text-[#3B2418] font-sans selection:bg-[#8EC5FF] selection:text-[#3B2418]"
        suppressHydrationWarning
      >
        {children}
        <BottomNav />
      </body>
    </html>
  );
}
