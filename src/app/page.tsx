import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { BrandMark } from "@/components/brand-mark";
import { Look } from "@/components/look";
import { ProductCard } from "@/components/product-card";
import { buttonVariants } from "@/components/ui/button";
import { listPublished } from "@/lib/products";
import { PANT_CUTS, type Product } from "@/lib/wardrobe";
import { cn } from "@/lib/utils";

const motifs = ["dune", "olive", "indigo", "clay", "saffron", "ivory"] as const;

const reasons = [
  {
    kicker: "The seat",
    title: "Nothing pulls",
    copy: "The seam sits below the body. In a cross-legged seat, a squat, or pigeon, the cloth stays low. The hip has room to open.",
    motif: "dune",
    silhouette: "Drop crotch",
    label: "Drop-crotch harem",
  },
  {
    kicker: "The waist",
    title: "Breath can drop",
    copy: "A soft waist leaves the belly alone. That is the point in pranayama, and in any pose you hold long enough to notice a band.",
    motif: "ivory",
    silhouette: "High rise",
    label: "High-rise harem with a soft waist",
  },
  {
    kicker: "The ankle",
    title: "The hem stays put",
    copy: "The cuff keeps cloth off the foot in standing work. The thigh stays full, so air moves when the room is warm.",
    motif: "saffron",
    silhouette: "Tapered cuff",
    label: "Tapered-cuff harem",
  },
] as const;

export const metadata = {
  description:
    "Comfortable unisex harem pants for yoga, seated practice, and warm days. A low seat, a soft waist, and a cuff that stays off the foot.",
};

export default function HomePage() {
  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-2 lg:py-16">
        <div>
          <div className="relative w-fit">
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-x-10 -inset-y-8 bg-[radial-gradient(ellipse_at_center,rgba(198,146,62,0.34),transparent_68%)]"
            />
            <BrandMark variant="lockup" priority imageClassName="h-64 sm:h-72" />
          </div>
          <p className="mt-8 text-[11px] tracking-[0.22em] uppercase">Yoga, stillness, and the day after</p>
          <h1 className="font-display mt-4 text-5xl leading-[0.95] sm:text-7xl">Room for the breath. Room for the hip.</h1>
          <p className="mt-6 max-w-md text-lg leading-8">
            A harem is a low seat and a full thigh, gathered at the ankle. The cloth gives when you sit, fold, or stand. Cut for practice, and worn home.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop?kind=harem-pants" className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-none px-6")}>
              Shop harem pants
            </Link>
            <Link href="/shop?kind=top" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 rounded-none px-6")}>
              Shop light tops
            </Link>
          </div>
        </div>
        <div className="relative min-h-[520px]">
          <Look
            motif="dune"
            kind="harem-pants"
            silhouette="Tapered cuff"
            label="Tapered harem for standing work"
            className="absolute top-8 left-0 h-[430px] w-[62%] ring-1 ring-foreground/10"
          />
          <Look
            motif="indigo"
            kind="top"
            silhouette="Tank"
            label="Light tank for a warm practice"
            className="absolute top-0 right-0 h-[250px] w-[46%] ring-1 ring-foreground/10"
          />
          <Look
            motif="saffron"
            kind="harem-pants"
            silhouette="Pleated"
            label="Pleated harem for a long sit"
            className="absolute right-2 bottom-0 h-[250px] w-[42%] ring-1 ring-foreground/10"
          />
        </div>
      </section>

      <section className="border-y border-border">
        <form action="/shop" className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="home-search" className="text-[11px] tracking-[0.18em] uppercase">
              Find a cloth
            </label>
            <input
              id="home-search"
              name="q"
              placeholder="Try linen, cotton, drop crotch"
              className="mt-2 h-12 w-full border border-input bg-transparent px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <button type="submit" className="h-12 bg-primary px-6 text-primary-foreground">
            Search
          </button>
        </form>
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-6">
          {[
            ["Drop crotch", "/shop?kind=harem-pants&cut=Drop%20crotch"],
            ["Linen", "/shop?q=linen"],
            ["Cotton", "/shop?q=cotton"],
            ["Viscose", "/shop?q=viscose"],
            ["Unisex", "/shop?who=unisex&kind=harem-pants"],
            ["High rise", "/shop?kind=harem-pants&cut=High%20rise"],
          ].map(([term, href]) => (
            <Link key={term} href={href} className="shrink-0 border border-border px-3 py-1.5 text-sm hover:border-foreground">
              {term}
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-secondary">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="text-[11px] tracking-[0.22em] uppercase">Why this cut</p>
          <h2 className="font-display mt-3 max-w-2xl text-4xl leading-tight sm:text-5xl">Made for the mat, and for sitting still.</h2>
          <p className="mt-5 max-w-2xl text-lg leading-8">
            The low-seat trouser is old. People wore it to sit on the floor — for a meal, for prayer, for practice — because the hip can open and the cloth stays out of the way.
          </p>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {reasons.map((reason) => (
              <article key={reason.title}>
                <Look
                  motif={reason.motif}
                  kind="harem-pants"
                  silhouette={reason.silhouette}
                  label={reason.label}
                  className="aspect-[4/5] ring-1 ring-foreground/10"
                />
                <p className="mt-4 text-[11px] tracking-[0.18em] uppercase">{reason.kicker}</p>
                <h3 className="font-display mt-2 text-3xl">{reason.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{reason.copy}</p>
              </article>
            ))}
          </div>
          <p className="font-display mt-12 max-w-2xl text-2xl leading-snug">
            Best for hatha, yin, restorative work, and a long sit. A fast series or a long inversion is happier in something fitted.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 lg:grid-cols-2">
        <Look
          motif="olive"
          kind="harem-pants"
          silhouette="Drop crotch"
          label="Olive drop-crotch harem"
          className="aspect-[4/5] ring-1 ring-foreground/10"
        />
        <div>
          <p className="text-[11px] tracking-[0.22em] uppercase">On the mat</p>
          <h2 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">Move, and the cloth comes with you.</h2>
          <p className="mt-5 text-lg leading-8">
            Hip openers have somewhere to go. Warrior, a fold, a seat on the floor: the volume stays in the thigh, and the cuff stays off the foot. Cotton, linen, khadi, and viscose let air through in a warm room.
          </p>
          <Link href="/shop?kind=harem-pants&cut=Drop%20crotch" className="mt-6 inline-block text-sm underline-offset-4 hover:underline">
            Shop the drop crotch
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-16 lg:grid-cols-2">
        <Look
          motif="ivory"
          kind="harem-pants"
          silhouette="Pleated"
          label="Ivory pleated harem for stillness"
          className="aspect-[4/5] ring-1 ring-foreground/10 lg:order-2"
        />
        <div className="lg:order-1">
          <p className="text-[11px] tracking-[0.22em] uppercase">In stillness</p>
          <h2 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">Cloth you stop noticing.</h2>
          <p className="mt-5 text-lg leading-8">
            Meditation, prayer, and breath ask for the same thing a long yin pose does: a soft waist, and cloth that stays still. A seat, the Yoga Sutras say, should be steady and comfortable. The pant is there to leave you alone. Then you walk out in it.
          </p>
          <Link href="/shop?who=unisex&kind=harem-pants" className="mt-6 inline-block text-sm underline-offset-4 hover:underline">
            Shop the unisex harem
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-4xl">The cuts</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Six ways to keep the ease. A quieter thigh, or a generous one. The ankle stays gathered.
            </p>
          </div>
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
          ["The cut", "Volume where the body bends, a cuff where the cloth should stay. Six silhouettes, one idea: comfort first."],
          ["The cloth", "Handloom cotton, khadi, stonewashed linen, viscose, and cupro. They take heat and let air through. Soft cloth, chosen for ease."],
          ["After practice", "Leave in the same pant. A tank, tunic, or camp shirt finishes it. Reserve a piece and the studio calls to confirm cloth and payment."],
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
        <WardrobeLink href="/shop?who=unisex" title="For every body" copy="One block, open through the hip, for practice and after." motif="olive" />
        <WardrobeLink href="/shop?who=men" title="For him" copy="A longer rise. The same ease in a seat or a lunge." motif="monsoon" />
        <WardrobeLink href="/shop?who=women" title="For her" copy="High rise and pleat, soft at the waist." motif="clay" />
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
