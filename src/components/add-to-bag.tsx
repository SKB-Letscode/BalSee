"use client";

import { useState } from "react";
import Link from "next/link";
import { useBag } from "@/components/bag-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SIZE_GUIDE, SWATCHES, type Product } from "@/lib/wardrobe";

export function AddToBag({ product }: { product: Product }) {
  const { add } = useBag();
  const [size, setSize] = useState(product.sizes.includes("M") ? "M" : product.sizes[0]);
  const [message, setMessage] = useState("");

  return (
    <form
      className="mt-8"
      onSubmit={(event) => {
        event.preventDefault();
        add({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          priceInr: product.priceInr,
          size,
          motif: product.motif,
          kind: product.kind,
          silhouette: product.silhouette,
        });
        setMessage(`${product.name} in ${size} is in the bag.`);
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] tracking-[0.18em] uppercase">Size</p>
        <Dialog>
          <DialogTrigger render={<Button variant="link" className="h-auto px-0" />}>
            Size guide
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">Elastic waist</DialogTitle>
              <DialogDescription>
                Harem waists are elastic. Pick the size that matches your relaxed waist. Tops follow the same letters.
              </DialogDescription>
            </DialogHeader>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="py-2 font-medium">Size</th>
                  <th className="py-2 font-medium">Waist</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_GUIDE.filter((row) => product.sizes.includes(row.size)).map((row) => (
                  <tr key={row.size} className="border-b border-border">
                    <td className="py-2">{row.size}</td>
                    <td className="py-2">{row.waist}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DialogContent>
        </Dialog>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {product.sizes.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setSize(option)}
            aria-pressed={size === option}
            className={`min-w-12 border px-3 py-2 text-sm ${size === option ? "border-foreground bg-foreground text-background" : "border-border"}`}
          >
            {option}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {product.colors.map((color) => (
          <span key={color} className="inline-flex items-center gap-2 text-sm">
            <span
              className="size-3 rounded-full ring-1 ring-foreground/20"
              style={{ backgroundColor: SWATCHES[color] ?? "#d8d0c4" }}
            />
            {color}
          </span>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button type="submit" className="h-12 rounded-none px-6">
          Add to bag
        </Button>
        <Link href="/bag" className="inline-flex h-12 items-center px-2 text-sm underline-offset-4 hover:underline">
          Go to bag
        </Link>
      </div>
      {message ? <p className="mt-4 text-sm">{message}</p> : null}
    </form>
  );
}
