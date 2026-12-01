import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24">
      <p className="text-[11px] tracking-[0.18em] uppercase">Missing</p>
      <h1 className="font-display mt-3 text-5xl">That piece is not on the floor.</h1>
      <p className="mt-4 text-muted-foreground">It may be a draft, or the link has changed.</p>
      <Link href="/shop" className="mt-8 inline-flex h-12 items-center bg-primary px-6 text-primary-foreground">
        Browse the drop
      </Link>
    </div>
  );
}
