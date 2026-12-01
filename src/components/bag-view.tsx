"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Look } from "@/components/look";
import { useBag } from "@/components/bag-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatInr, type Product } from "@/lib/wardrobe";

export function BagView() {
  const { lines, setQty, remove, clear } = useBag();
  const [catalog, setCatalog] = useState<Product[] | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<{ id: string; totalInr: number; buyerName: string; city: string } | null>(null);

  useEffect(() => {
    fetch("/api/catalog")
      .then((response) => response.json())
      .then((body: { products: Product[] }) => setCatalog(body.products))
      .catch(() => setCatalog([]));
  }, []);

  const priced = useMemo(() => {
    return lines.map((line) => {
      const live = catalog?.find((product) => product.id === line.productId);
      return {
        ...line,
        priceInr: live?.priceInr ?? line.priceInr,
        missing: catalog !== null && !live,
      };
    });
  }, [catalog, lines]);

  const total = priced.reduce((sum, line) => (line.missing ? sum : sum + line.priceInr * line.qty), 0);

  async function reserve() {
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          city,
          note,
          items: priced
            .filter((line) => !line.missing)
            .map((line) => ({ productId: line.productId, size: line.size, qty: line.qty })),
        }),
      });
      const body = (await response.json()) as { error?: string; id?: string; totalInr?: number; buyerName?: string; city?: string };
      if (!response.ok || !body.id) {
        setError(body.error ?? "The reserve did not go through.");
        return;
      }
      setDone({
        id: body.id,
        totalInr: body.totalInr ?? total,
        buyerName: body.buyerName ?? name,
        city: body.city ?? city,
      });
      clear();
    } catch {
      setError("The reserve did not go through. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <p className="text-[11px] tracking-[0.18em] uppercase">Reserved</p>
        <h1 className="font-display mt-3 text-5xl">We have the request.</h1>
        <p className="mt-4 text-lg leading-8">
          {done.buyerName}, we will phone to confirm the pieces for {done.city}. Nothing is charged on this site.
        </p>
        <p className="mt-6 text-sm text-muted-foreground">
          Reference {done.id.slice(0, 8).toUpperCase()} · {formatInr(done.totalInr)}
        </p>
        <Link href="/shop" className="mt-8 inline-flex h-12 items-center bg-primary px-6 text-primary-foreground">
          Back to the drop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-4 py-10 lg:grid-cols-[1.1fr_0.9fr]">
      <section>
        <p className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">Bag</p>
        <h1 className="font-display mt-2 text-5xl">Your reserve</h1>
        {lines.length === 0 ? (
          <div className="mt-10 border border-border px-6 py-14">
            <p className="font-display text-3xl">The bag is empty.</p>
            <p className="mt-3 text-sm text-muted-foreground">Search a cut, or start with the unisex harem.</p>
            <Link href="/shop?who=unisex" className="mt-6 inline-flex h-12 items-center bg-primary px-6 text-primary-foreground">
              Shop unisex
            </Link>
          </div>
        ) : (
          <ul className="mt-8 divide-y divide-border border-y border-border">
            {priced.map((line) => (
              <li key={`${line.productId}-${line.size}`} className="flex gap-4 py-4">
                <Look motif={line.motif} kind={line.kind} silhouette={line.silhouette} className="h-28 w-20 shrink-0" />
                <div className="min-w-0 flex-1">
                  <Link href={`/product/${line.slug}`} className="font-display text-2xl hover:underline">
                    {line.name}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {line.silhouette} · Size {line.size}
                  </p>
                  {line.missing ? <p className="mt-1 text-sm">This piece has left the floor.</p> : null}
                  <div className="mt-3 flex items-center gap-3">
                    <button type="button" className="border px-2" onClick={() => setQty(line.productId, line.size, line.qty - 1)} aria-label="Decrease quantity">
                      −
                    </button>
                    <span className="tabular-nums">{line.qty}</span>
                    <button type="button" className="border px-2" onClick={() => setQty(line.productId, line.size, line.qty + 1)} aria-label="Increase quantity">
                      +
                    </button>
                    <button type="button" className="text-sm underline" onClick={() => remove(line.productId, line.size)}>
                      Remove
                    </button>
                  </div>
                </div>
                <p className="text-sm tabular-nums">{formatInr(line.priceInr * line.qty)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="border border-border p-5 sm:p-7">
        <h2 className="font-display text-3xl">Confirm by phone</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Leave a name, a phone number, and a city. Balsee calls to confirm cloth and payment. The total is taken from current prices.
        </p>
        <form
          className="mt-6 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void reserve();
          }}
        >
          <Field label="Name" value={name} onChange={setName} autoComplete="name" />
          <Field label="Phone" value={phone} onChange={setPhone} autoComplete="tel" />
          <Field label="Email, if you want one" value={email} onChange={setEmail} autoComplete="email" required={false} />
          <Field label="City" value={city} onChange={setCity} autoComplete="address-level2" />
          <div className="grid gap-2">
            <Label htmlFor="note">Note</Label>
            <Textarea id="note" value={note} onChange={(event) => setNote(event.target.value)} className="min-h-24 rounded-none" placeholder="A length, a colour, a date you need it." />
          </div>
          <div className="flex items-baseline justify-between border-t border-border pt-4">
            <span className="text-sm">To confirm</span>
            <span className="font-display text-3xl tabular-nums">{formatInr(total)}</span>
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" className="h-12 rounded-none" disabled={pending || lines.length === 0 || priced.every((line) => line.missing)}>
            {pending ? "Sending…" : "Request the reserve"}
          </Button>
          <p className="text-xs leading-5 text-muted-foreground">
            We keep this only to confirm your reserve. It is not shown on the shop.
          </p>
        </form>
      </section>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  autoComplete,
  required = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  required?: boolean;
}) {
  const id = label.toLowerCase().replace(/[^a-z]+/g, "-");
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        required={required}
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-none"
      />
    </div>
  );
}
