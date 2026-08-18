import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import ClientWidgets from "@/components/ClientWidgets";
import Providers from "@/components/Providers";
import "./globals.css";

const display = Playfair_Display({
  variable: "--font-display",
  weight: ["400", "600", "700"],
  subsets: ["latin"],
});

const sans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NEEYAH Muse",
  description: "Editorial unisex fashion — curated abayas, sneakers, and more.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-(--background) text-(--foreground)">
        <Providers>{children}</Providers>
        <ClientWidgets />
      </body>
    </html>
  );
}
