import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AddToBag } from "@/components/add-to-bag";
import { Look } from "@/components/look";
import { ProductCard } from "@/components/product-card";
import { getPublishedBySlug, listPublished } from "@/lib/products";
import { audienceLabel, formatInr, kindLabel } from "@/lib/wardrobe";

export const instant = false;

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const product = await getPublishedBySlug(slug);
  if (!product) notFound();
  const related = (await listPublished())
    .filter((item) => item.id !== product.id && (item.kind === product.kind || item.audience === product.audience))
    .slice(0, 3);

  return (
    <article className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid items-start gap-10 lg:grid-cols-2">
        <Look
          motif={product.motif}
          kind={product.kind}
          silhouette={product.silhouette}
          label={`${product.name}, ${product.silhouette} in ${product.fabric}`}
          className="aspect-[4/5] ring-1 ring-foreground/10"
        />
        <div>
          <p className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
            {audienceLabel(product.audience)} · {kindLabel(product.kind)}
          </p>
          <h1 className="font-display mt-3 text-5xl sm:text-6xl">{product.name}</h1>
          <p className="mt-4 text-2xl tabular-nums">{formatInr(product.priceInr)}</p>
          <p className="mt-4 max-w-md text-lg leading-8">{product.summary}</p>
          <p className="mt-4 text-sm text-muted-foreground">
            {product.fabric} · {product.silhouette}
          </p>
          <AddToBag product={product} />
          <div className="mt-10 max-w-md space-y-4 text-sm leading-7">
            {product.description.split("\n").map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p className="text-muted-foreground">Cold wash. Hang in the shade. The drape comes back.</p>
          </div>
        </div>
      </div>
      {related.length > 0 ? (
        <section className="mt-16">
          <h2 className="font-display text-4xl">Worn with</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
