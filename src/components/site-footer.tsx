import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { PANT_CUTS, TOP_CUTS } from "@/lib/wardrobe";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" aria-label="BalSee home" className="inline-flex">
            <BrandMark variant="lockup" className="block w-full max-w-xs" imageClassName="h-auto w-full" />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
            Unisex harem pants, and the tops that belong with them. Cut for men, women, and everybody in between.
          </p>
        </div>
        <div>
          <p className="text-[11px] tracking-[0.18em] uppercase">Harem cuts</p>
          <ul className="mt-3 space-y-2 text-sm">
            {PANT_CUTS.map((cut) => (
              <li key={cut}>
                <Link href={`/shop?kind=harem-pants&cut=${encodeURIComponent(cut)}`} className="hover:underline">
                  {cut}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[11px] tracking-[0.18em] uppercase">Tops</p>
          <ul className="mt-3 space-y-2 text-sm">
            {TOP_CUTS.map((cut) => (
              <li key={cut}>
                <Link href={`/shop?kind=top&cut=${encodeURIComponent(cut)}`} className="hover:underline">
                  {cut}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[11px] tracking-[0.18em] uppercase">House</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/shop" className="hover:underline">
                The drop
              </Link>
            </li>
            <li>
              <Link href="/bag" className="hover:underline">
                Bag
              </Link>
            </li>
            <li>
              <Link href="/studio" className="hover:underline">
                Studio
              </Link>
            </li>
            <li>balsee.com</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
