import Link from "next/link";
import { Look } from "@/components/look";
import { audienceLabel, formatInr, kindLabel, type Product } from "@/lib/wardrobe";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative overflow-hidden ring-1 ring-foreground/10">
        <Look
          motif={product.motif}
          kind={product.kind}
          silhouette={product.silhouette}
          className="aspect-[4/5] transition duration-500 group-hover:scale-[1.03]"
        />
        {product.featured ? (
          <span className="absolute top-3 left-3 bg-background/90 px-2 py-1 text-[10px] tracking-[0.16em] uppercase">
            In the edit
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
        {audienceLabel(product.audience)} · {kindLabel(product.kind)}
      </p>
      <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="font-display text-base leading-tight whitespace-nowrap min-[420px]:text-lg sm:text-xl">{product.name}</h3>
        <p className="text-sm tabular-nums">{formatInr(product.priceInr)}</p>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {product.silhouette} · {product.fabric}
      </p>
    </Link>
  );
}
