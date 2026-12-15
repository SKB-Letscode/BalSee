"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { formatInr, searchProducts, type Product } from "@/lib/wardrobe";

export function SearchBox() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/catalog", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("catalog");
        return response.json() as Promise<{ products: Product[] }>;
      })
      .then((body) => setProducts(body.products))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setFailed(true);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "/" && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) {
        event.preventDefault();
        const visible = [...document.querySelectorAll<HTMLInputElement>("[data-balsee-search]")].find(
          (field) => field.getClientRects().length > 0,
        );
        visible?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const matches = useMemo(() => (products ? searchProducts(products, query).slice(0, 6) : []), [products, query]);

  return (
    <div className="relative w-full">
      <form
        action="/shop"
        onSubmit={(event) => {
          event.preventDefault();
          const next = query.trim();
          router.push(next ? `/shop?q=${encodeURIComponent(next)}` : "/shop");
          setOpen(false);
        }}
      >
        <Input
          data-balsee-search=""
          name="q"
          value={query}
          placeholder="Search cuts, cloth, tops"
          aria-label="Search the shop"
          autoComplete="off"
          className="h-11 rounded-none bg-background px-3"
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
        />
      </form>
      {open && query.trim() ? (
        <div className="absolute z-50 mt-1 w-full border border-border bg-popover p-2">
          {failed ? (
            <p className="px-2 py-3 text-sm text-muted-foreground">
              Search is taking a moment.{" "}
              <Link href="/shop" className="underline">
                Open the shop
              </Link>
            </p>
          ) : products === null ? (
            <p className="px-2 py-3 text-sm text-muted-foreground">Looking through the drop…</p>
          ) : matches.length === 0 ? (
            <p className="px-2 py-3 text-sm">Nothing matches that yet.</p>
          ) : (
            <ul>
              {matches.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/product/${product.slug}`}
                    className="flex items-baseline justify-between gap-3 px-2 py-2 text-sm hover:bg-muted"
                    onClick={() => setOpen(false)}
                  >
                    <span>
                      <span className="font-medium">{product.name}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {product.silhouette} · {product.fabric}
                      </span>
                    </span>
                    <span className="tabular-nums">{formatInr(product.priceInr)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link
            href={`/shop?q=${encodeURIComponent(query.trim())}`}
            className="block px-2 py-2 text-xs tracking-[0.14em] uppercase hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            See the full search
          </Link>
        </div>
      ) : null}
    </div>
  );
}
