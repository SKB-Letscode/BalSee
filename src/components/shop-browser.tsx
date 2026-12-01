"use client";

import { useMemo, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { filterProducts, shopTitle, type Product, type ShopFilters } from "@/lib/wardrobe";

export function ShopBrowser({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const q = params.get("q") ?? "";
  const who = params.get("who") ?? "";
  const kind = params.get("kind") ?? "";
  const cut = params.get("cut") ?? "";
  const fabric = params.get("fabric") ?? "";
  const only = params.get("only") ?? "";
  const sort = params.get("sort") ?? "";
  const filters = useMemo<ShopFilters>(
    () => ({
      q: q || undefined,
      who: who || undefined,
      kind: kind || undefined,
      cut: cut || undefined,
      fabric: fabric || undefined,
      only: only || undefined,
      sort: sort || undefined,
    }),
    [q, who, kind, cut, fabric, only, sort],
  );
  const list = useMemo(() => filterProducts(products, filters), [products, filters]);
  const cuts = unique(products.map((product) => product.silhouette));
  const fabrics = unique(products.map((product) => product.fabric));

  function update(next: Record<string, string | null>) {
    const query = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(next)) {
      if (!value) query.delete(key);
      else query.set(key, value);
    }
    const text = query.toString();
    router.replace(text ? `${pathname}?${text}` : pathname, { scroll: false });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">Shop</p>
          <h1 className="font-display mt-2 text-4xl sm:text-5xl">{shopTitle(filters)}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {list.length} {list.length === 1 ? "piece" : "pieces"}
            {filters.who === "men" || filters.who === "women"
              ? filters.only === "1"
                ? ""
                : " · unisex included"
              : ""}
          </p>
        </div>
        <select
          aria-label="Sort the shop"
          value={filters.sort ?? "featured"}
          onChange={(event) => update({ sort: event.target.value === "featured" ? null : event.target.value })}
          className="h-11 border border-input bg-transparent px-3 text-sm"
        >
          <option value="featured">Edit first</option>
          <option value="price-asc">Price, low</option>
          <option value="price-desc">Price, high</option>
          <option value="name">Name</option>
        </select>
      </div>

      <div className="mt-8 flex flex-col gap-8 lg:flex-row">
        <aside className="lg:w-52 lg:shrink-0">
          <FilterGroup label="Wardrobe">
            <Chip active={!filters.who && !filters.kind} onClick={() => update({ who: null, kind: null, only: null })}>
              All
            </Chip>
            <Chip active={filters.who === "unisex"} onClick={() => update({ who: "unisex", only: null })}>
              Unisex
            </Chip>
            <Chip active={filters.who === "men"} onClick={() => update({ who: "men" })}>
              Men
            </Chip>
            <Chip active={filters.who === "women"} onClick={() => update({ who: "women" })}>
              Women
            </Chip>
            <Chip active={filters.kind === "harem-pants"} onClick={() => update({ kind: filters.kind === "harem-pants" ? null : "harem-pants" })}>
              Harem
            </Chip>
            <Chip active={filters.kind === "top"} onClick={() => update({ kind: filters.kind === "top" ? null : "top" })}>
              Tops
            </Chip>
          </FilterGroup>
          {(filters.who === "men" || filters.who === "women") && (
            <label className="mt-4 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={filters.only === "1"}
                onChange={(event) => update({ only: event.target.checked ? "1" : null })}
              />
              Hide unisex
            </label>
          )}
          <FilterGroup label="Cut">
            {cuts.map((cut) => (
              <Chip key={cut} active={filters.cut === cut} onClick={() => update({ cut: filters.cut === cut ? null : cut })}>
                {cut}
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup label="Cloth">
            {fabrics.map((fabric) => (
              <Chip
                key={fabric}
                active={filters.fabric === fabric}
                onClick={() => update({ fabric: filters.fabric === fabric ? null : fabric })}
              >
                {fabric}
              </Chip>
            ))}
          </FilterGroup>
          <Button variant="ghost" className="mt-4 px-0" onClick={() => router.replace(pathname)}>
            Clear filters
          </Button>
        </aside>
        <div className="min-w-0 flex-1">
          {list.length === 0 ? (
            <div className="border border-border px-6 py-16 text-center">
              <p className="font-display text-3xl">Nothing in this cut yet.</p>
              <p className="mx-auto mt-3 max-w-sm text-sm text-muted-foreground">
                Try another cloth, or clear the filters and search the whole drop.
              </p>
              <Button className="mt-6 h-11 rounded-none px-5" onClick={() => router.replace(pathname)}>
                Show the drop
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
              {list.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-6 first:mt-0">
      <p className="text-[11px] tracking-[0.18em] uppercase">{label}</p>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border px-2.5 py-1 text-left text-sm ${active ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"}`}
      aria-pressed={active}
    >
      {children}
    </button>
  );
}

function unique(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}
