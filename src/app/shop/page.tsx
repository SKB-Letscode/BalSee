import { connection } from "next/server";
import { Suspense } from "react";
import { ShopBrowser } from "@/components/shop-browser";
import { listPublished } from "@/lib/products";

export const metadata = {
  title: "Shop",
  description: "Search unisex, men's, and women's harem pants and tops from Balsee.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopFallback />}>
      <ShopLoader />
    </Suspense>
  );
}

async function ShopLoader() {
  await connection();
  const products = await listPublished();
  return <ShopBrowser products={products} />;
}

function ShopFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="h-12 w-48 animate-pulse bg-muted" />
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="aspect-[4/5] animate-pulse bg-muted" />
        ))}
      </div>
    </div>
  );
}
