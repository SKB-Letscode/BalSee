"use client";

import Link from "next/link";
import { Bell, Menu, ShoppingBag, User } from "lucide-react";
import { SearchBox } from "@/components/search-box";
import { useBag } from "@/components/bag-provider";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/brand-mark";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const links = [
  { href: "/shop?kind=harem-pants", label: "Harem" },
  { href: "/shop?who=unisex", label: "Unisex" },
  { href: "/shop?who=men", label: "Men" },
  { href: "/shop?who=women", label: "Women" },
  { href: "/shop?kind=top", label: "Tops" },
];

const promos = [
  { href: "/shop?kind=harem-pants", kicker: "The cut", title: "Unisex harem", detail: "Open through the hip" },
  { href: "/shop?who=unisex", kicker: "The waist", title: "Nothing pulls", detail: "A soft band, or none" },
  { href: "/shop", kicker: "The order", title: "Reserve a pair", detail: "We confirm by phone" },
];

export function SiteHeader() {
  const { count } = useBag();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/92 backdrop-blur-md">
      <div className="border-b border-border px-4 py-2 text-center text-[11px] tracking-[0.18em] uppercase">
        Reserve a piece. We confirm by phone. No charge on this site.
      </div>
      <div className="flex items-start gap-3 px-4 pt-3 sm:px-6">
        <Link href="/" aria-label="BalSee home" className="block h-36 shrink-0 overflow-hidden sm:h-40">
          <BrandMark priority className="block h-[112%] w-auto" imageClassName="h-full w-auto" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col gap-4 pt-1">
          <div className="flex min-w-0 items-start gap-3">
          <Sheet>
            <SheetTrigger render={<Button variant="outline" size="icon" aria-label="Open menu" />}>
              <Menu />
            </SheetTrigger>
            <SheetContent side="left">
              <SheetHeader>
                <SheetTitle>
                  <Link href="/" aria-label="BalSee home">
                    <BrandMark className="block w-32" imageClassName="h-auto w-full" />
                  </Link>
                </SheetTitle>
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
          <div className="hidden min-w-0 flex-1 md:block">
            <SearchBox />
          </div>
          <Link href="/shop?kind=harem-pants" className="hidden min-w-0 flex-1 lg:block xl:hidden">
            <p className="text-[10px] tracking-[0.18em] uppercase">The cut</p>
            <p className="font-display text-2xl leading-none">Unisex harem, open through the hip</p>
            <p className="mt-1 text-xs text-muted-foreground">Reserve a pair. We confirm by phone.</p>
          </Link>
          <div className="hidden shrink-0 items-center gap-12 xl:flex">
            {promos.map((promo) => (
              <Link key={promo.title} href={promo.href} className="min-w-0">
                <p className="text-[10px] tracking-[0.18em] uppercase">{promo.kicker}</p>
                <p className="font-display text-xl leading-none">{promo.title}</p>
                <p className="mt-1 text-xs leading-4 text-muted-foreground">{promo.detail}</p>
              </Link>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
          <Sheet>
            <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Notifications" className="size-10" />}>
              <Bell className="size-5" />
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Notifications</SheetTitle>
              </SheetHeader>
              <p className="px-4 text-sm text-muted-foreground">Nothing new yet.</p>
            </SheetContent>
          </Sheet>
          <Link
            href="/bag"
            aria-label={count > 0 ? `Bag, ${count} ${count === 1 ? "piece" : "pieces"}` : "Bag"}
            className="relative inline-flex size-10 items-center justify-center rounded-lg hover:bg-muted"
          >
            <ShoppingBag className="size-5" />
            {count > 0 ? (
              <span className="absolute top-0.5 right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                {count}
              </span>
            ) : null}
          </Link>
          <Sheet>
            <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Account" className="size-10" />}>
              <User className="size-5" />
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Account</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-2 px-4">
                <Button variant="outline" disabled>
                  Log in
                </Button>
                <Button variant="ghost" disabled>
                  Log out
                </Button>
                <p className="text-sm text-muted-foreground">Sign-in will be connected in a later update.</p>
              </div>
            </SheetContent>
          </Sheet>
          </div>
          </div>
          <p className="pr-10 text-center font-display text-3xl leading-none sm:pr-32 sm:text-5xl">Sale — up to 60% off</p>
        </div>
      </div>
      <nav className="flex gap-6 overflow-x-auto border-t border-border px-4 py-3 text-sm sm:justify-evenly sm:px-8">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="shrink-0 hover:underline">
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="px-4 pb-3 md:hidden">
        <SearchBox />
      </div>
    </header>
  );
}
