"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { SearchBox } from "@/components/search-box";
import { useBag } from "@/components/bag-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const links = [
  { href: "/shop?kind=harem-pants", label: "Harem" },
  { href: "/shop?who=unisex", label: "Unisex" },
  { href: "/shop?who=men", label: "Men" },
  { href: "/shop?who=women", label: "Women" },
  { href: "/shop?kind=top", label: "Tops" },
];

export function SiteHeader() {
  const { count } = useBag();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/92 backdrop-blur-md">
      <div className="border-b border-border px-4 py-2 text-center text-[11px] tracking-[0.18em] uppercase">
        Reserve a piece. We confirm by phone. No charge on this site.
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3">
        <Link href="/" className="order-1 shrink-0" aria-label="BalSee home">
          <BrandMark variant="wordmark" priority imageClassName="h-9 sm:h-11" />
        </Link>
        <div className="order-2 ml-auto flex items-center gap-2 md:order-4 md:ml-0">
          <Link href="/bag" className="text-sm tracking-wide">
            Bag{count > 0 ? ` ${count}` : ""}
          </Link>
          <Sheet>
            <SheetTrigger
              render={<Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu" />}
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side="left">
              <SheetHeader>
                <SheetTitle className="sr-only">BalSee</SheetTitle>
                <BrandMark variant="wordmark" imageClassName="h-12" />
              </SheetHeader>
              <nav className="flex flex-col gap-4 px-4 text-lg">
                {links.map((link) => (
                  <Link key={link.href} href={link.href}>
                    {link.label}
                  </Link>
                ))}
                <Link href="/studio">Studio</Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
        <nav className="order-3 hidden items-center gap-5 text-sm md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="order-4 w-full md:order-3 md:ml-auto md:w-80">
          <SearchBox />
        </div>
      </div>
    </header>
  );
}
