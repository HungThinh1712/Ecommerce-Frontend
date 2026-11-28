import type { Metadata } from "next";
import { Jost } from "next/font/google";
import "./globals.css";
import { SiteFrame } from "@atelier/ui";

const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });

export const metadata: Metadata = {
  title: "Maison Lumen",
  description: "Jewelry storefront composed from separate Next.js frontends.",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png", sizes: "64x64" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={jost.className}>
        <SiteFrame>{children}</SiteFrame>
      </body>
    </html>
  );
}
