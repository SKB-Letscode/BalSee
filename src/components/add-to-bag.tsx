"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SIZE_GUIDE, SWATCHES, type Product } from "@/lib/wardrobe";

export function AddToBag({ product }: { product: Product }) {
  const [size, setSize] = useState(product.sizes.includes("M") ? "M" : product.sizes[0]);
  const [noticeOpen, setNoticeOpen] = useState(false);

  return (
    <form
      className="mt-8"
      onSubmit={(event) => {
        event.preventDefault();
        setNoticeOpen(true);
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
      <Dialog open={noticeOpen} onOpenChange={setNoticeOpen}>
        <DialogContent
          overlayClassName="bg-black/45 supports-backdrop-filter:backdrop-blur-sm"
          className="rounded-none bg-background shadow-2xl sm:max-w-md"
        >
          <DialogHeader>
            <p className="text-[11px] tracking-[0.18em] uppercase">Under construction</p>
            <DialogTitle className="font-display text-3xl">The bag is not open yet.</DialogTitle>
            <DialogDescription className="text-base leading-7">
              {product.name} stays on the floor for now. Browse the drop, and reserving a piece will be here when the shop is ready.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="rounded-none bg-transparent">
            <DialogClose render={<Button className="h-12 rounded-none px-6" />}>Keep browsing</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  );
}
