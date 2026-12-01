import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { Look } from "@/components/look";
import { ProductCard } from "@/components/product-card";
import { buttonVariants } from "@/components/ui/button";
import { listPublished } from "@/lib/products";
import { PANT_CUTS, type Product } from "@/lib/wardrobe";
import { cn } from "@/lib/utils";

const motifs = ["dune", "olive", "indigo", "clay", "saffron", "ivory"] as const;

export default function HomePage() {
  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-2 lg:py-16">
        <div>
          <p className="text-[11px] tracking-[0.22em] uppercase">Balsee · Unisex first</p>
          <h1 className="font-display mt-4 text-5xl leading-[0.95] sm:text-7xl">The harem, cut for every body.</h1>
          <p className="mt-6 max-w-md text-lg leading-8">
            Drop crotch, tapered cuff, wide sail, cropped, high rise, and pleat. Then the tops that finish the wardrobe, for men and for women.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop?who=unisex&kind=harem-pants" className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-none px-6")}>
              Shop unisex harem
            </Link>
            <Link href="/shop?kind=top" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 rounded-none px-6")}>
              Shop tops
            </Link>
          </div>
        </div>
        <div className="relative min-h-[520px]">
          <Look
            motif="dune"
            kind="harem-pants"
            silhouette="Tapered cuff"
            label="Sand tapered harem"
            className="absolute top-8 left-0 h-[430px] w-[62%] ring-1 ring-foreground/10"
          />
          <Look
            motif="indigo"
            kind="top"
            silhouette="Tank"
            label="Ivory studio tank"
            className="absolute top-0 right-0 h-[250px] w-[46%] ring-1 ring-foreground/10"
          />
          <Look
            motif="saffron"
            kind="harem-pants"
            silhouette="Pleated"
            label="Saffron pleated harem"
            className="absolute right-2 bottom-0 h-[250px] w-[42%] ring-1 ring-foreground/10"
          />
        </div>
      </section>

      <section className="border-y border-border">
        <form action="/shop" className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="home-search" className="text-[11px] tracking-[0.18em] uppercase">
              Search the drape
            </label>
            <input
              id="home-search"
              name="q"
              placeholder="Try linen, drop crotch, camp shirt"
              className="mt-2 h-12 w-full border border-input bg-transparent px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <button type="submit" className="h-12 bg-primary px-6 text-primary-foreground">
            Search
          </button>
        </form>
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-6">
          {["Drop crotch", "Linen", "Unisex", "Tops", "Men", "Women"].map((term) => (
            <Link
              key={term}
              href={term === "Unisex" ? "/shop?who=unisex" : term === "Tops" ? "/shop?kind=top" : term === "Men" ? "/shop?who=men" : term === "Women" ? "/shop?who=women" : `/shop?q=${encodeURIComponent(term)}`}
              className="shrink-0 border border-border px-3 py-1.5 text-sm hover:border-foreground"
            >
              {term}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-4xl">The cuts</h2>
          <Link href="/shop?kind=harem-pants" className="text-sm underline-offset-4 hover:underline">
            All harem
          </Link>
        </div>
        <div className="mt-6 flex gap-4 overflow-x-auto pb-2">
          {PANT_CUTS.map((cut, index) => (
            <Link key={cut} href={`/shop?kind=harem-pants&cut=${encodeURIComponent(cut)}`} className="w-40 shrink-0">
              <Look motif={motifs[index] ?? "dune"} kind="harem-pants" silhouette={cut} className="aspect-[4/5] ring-1 ring-foreground/10" />
              <p className="mt-3 text-sm">{cut}</p>
            </Link>
          ))}
        </div>
      </section>

      <Suspense fallback={<GridFallback title="In the edit" />}>
        <Drop />
      </Suspense>

      <section className="mx-auto grid max-w-6xl gap-px bg-border px-4 py-4 sm:grid-cols-3">
        {[
          ["The cut", "A harem is a full leg with a gathered ankle. Balsee keeps six cuts so the volume can be quiet or generous."],
          ["The cloth", "Handloom cotton, stonewashed linen, khadi, viscose, cupro, and a dry jersey. Heat comes first."],
          ["The reserve", "Choose a size, leave a phone number, and the studio calls to confirm. Payment is arranged on that call."],
        ].map(([title, copy]) => (
          <article key={title} className="bg-background p-6">
            <h2 className="font-display text-3xl">{title}</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{copy}</p>
          </article>
        ))}
      </section>
    </div>
  );
}

async function Drop() {
  await connection();
  const products = await listPublished();
  const featured = products
    .filter((product) => product.featured)
    .sort((a, b) => Number(b.kind === "harem-pants") - Number(a.kind === "harem-pants") || a.name.localeCompare(b.name))
    .slice(0, 4);
  const edit = featured.length >= 4 ? featured : products.slice(0, 4);
  const tops = products.filter((product) => product.kind === "top").slice(0, 4);
  return (
    <>
      <ProductBand title="In the edit" href="/shop" products={edit} />
      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-14 md:grid-cols-3">
        <WardrobeLink href="/shop?who=unisex" title="For every body" copy="The unisex block is the house fit." motif="olive" />
        <WardrobeLink href="/shop?who=men" title="For him" copy="A longer rise, the same drape." motif="monsoon" />
        <WardrobeLink href="/shop?who=women" title="For her" copy="High rise, pleat, and wrap." motif="clay" />
      </section>
      <ProductBand title="Tops for the same wardrobe" href="/shop?kind=top" products={tops} />
    </>
  );
}

function ProductBand({ title, href, products }: { title: string; href: string; products: Product[] }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-display text-4xl">{title}</h2>
        <Link href={href} className="text-sm underline-offset-4 hover:underline">
          View
        </Link>
      </div>
      {products.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">The edit is empty. Publish a piece from the studio.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}

function WardrobeLink({
  href,
  title,
  copy,
  motif,
}: {
  href: string;
  title: string;
  copy: string;
  motif: "olive" | "monsoon" | "clay";
}) {
  return (
    <Link href={href} className="group block ring-1 ring-foreground/10">
      <Look motif={motif} kind="harem-pants" className="aspect-[5/3]" />
      <div className="p-4">
        <h3 className="font-display text-3xl group-hover:underline">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{copy}</p>
      </div>
    </Link>
  );
}

function GridFallback({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h2 className="font-display text-4xl">{title}</h2>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="aspect-[4/5] animate-pulse bg-muted" />
        ))}
      </div>
    </section>
  );
}
