import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { BagProvider } from "@/components/bag-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Balsee",
    template: "%s · Balsee",
  },
  description:
    "Unisex harem pants, with men's and women's cuts and the tops that belong with them. Search the drop and reserve a piece from Balsee.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <BagProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </BagProvider>
      </body>
    </html>
  );
}
