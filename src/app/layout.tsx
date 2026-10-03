import type { Metadata } from "next";
import ClientWidgets from "@/components/ClientWidgets";
import Providers from "@/components/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEEYAH Muse",
  description: "Editorial unisex fashion - curated abayas, sneakers, and more.",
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
