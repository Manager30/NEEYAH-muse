import type { Metadata } from "next";
import ClientWidgets from "@/components/ClientWidgets";
import Providers from "@/components/Providers";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "NEEYAH Muse | Abayas, Jalabs, Hijabs, Jewellery & Fashion in Nigeria",
    template: "%s | NEEYAH Muse",
  },
  description:
    "Shop premium modest fashion in Nigeria: abayas, jalabs, hijabs, luxury lace, jewellery, bags, slides and more. Secure checkout.",
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_NG",
    url: "/",
    title: "NEEYAH Muse | Editorial Modest Fashion",
    description: "Premium abayas, jalabs, hijabs, jewellery and more.",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-(--background) text-(--foreground)">
        <Providers>{children}</Providers>
        <ClientWidgets />
      </body>
    </html>
  );
}