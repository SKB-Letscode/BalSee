"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  MOTIFS,
  PANT_CUTS,
  SUGGESTED_FABRICS,
  TOP_CUTS,
  audienceLabel,
  formatInr,
  kindLabel,
  type Audience,
  type Kind,
  type Motif,
  type Product,
  type Status,
} from "@/lib/wardrobe";

type OrderItem = { name: string; size: string; qty: number; priceInr: number };
type OrderRow = {
  id: string;
  buyerName: string;
  email: string;
  phone: string;
  city: string;
  note: string;
  items: OrderItem[];
  totalInr: number;
  createdAt: string;
};

type Draft = {
  id?: string;
  name: string;
  slug: string;
  summary: string;
  description: string;
  priceInr: string;
  audience: Audience;
  kind: Kind;
  silhouette: string;
  fabric: string;
  colors: string;
  sizes: string[];
  motif: Motif;
  featured: boolean;
  status: Status;
};

const sizes = ["XS", "S", "M", "L", "XL", "XXL"];

function blankDraft(): Draft {
  return {
    name: "",
    slug: "",
    summary: "",
    description: "",
    priceInr: "4290",
    audience: "unisex",
    kind: "harem-pants",
    silhouette: "Drop crotch",
    fabric: "Handloom cotton",
    colors: "Sand",
    sizes: ["S", "M", "L", "XL"],
    motif: "dune",
    featured: false,
    status: "draft",
  };
}

function fromProduct(product: Product): Draft {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    summary: product.summary,
    description: product.description,
    priceInr: String(product.priceInr),
    audience: product.audience,
    kind: product.kind,
    silhouette: product.silhouette,
    fabric: product.fabric,
    colors: product.colors.join(", "),
    sizes: product.sizes,
    motif: product.motif,
    featured: product.featured,
    status: product.status,
  };
}

async function studioFetch(url: string, init?: RequestInit) {
  const headers = new Headers(init?.headers);
  headers.set("x-balsee-studio", "1");
  return fetch(url, { ...init, headers });
}

export function StudioApp() {
  const [phase, setPhase] = useState<"loading" | "locked" | "gate" | "open">("loading");
  const [key, setKey] = useState("");
  const [gateError, setGateError] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [tab, setTab] = useState<"pieces" | "reserves">("pieces");
  const [draft, setDraft] = useState<Draft>(blankDraft);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function loadFloor() {
    const [productResponse, orderResponse] = await Promise.all([
      studioFetch("/api/studio/products"),
      studioFetch("/api/studio/orders"),
    ]);
    if (productResponse.status === 401 || orderResponse.status === 401) {
      setPhase("gate");
      return;
    }
    if (!productResponse.ok) {
      setPhase("locked");
      return;
    }
    const productBody = (await productResponse.json()) as { products: Product[] };
    const orderBody = orderResponse.ok ? ((await orderResponse.json()) as { orders: OrderRow[] }) : { orders: [] };
    setProducts(productBody.products);
    setOrders(orderBody.orders);
    setPhase("open");
  }

  useEffect(() => {
    studioFetch("/api/studio/session")
      .then((response) => response.json())
      .then((body: { configured: boolean; signedIn: boolean }) => {
        if (!body.configured) {
          setPhase("locked");
          return;
        }
        if (!body.signedIn) {
          setPhase("gate");
          return;
        }
        return loadFloor();
      })
      .catch(() => setPhase("locked"));
  }, []);

  async function enter(event: FormEvent) {
    event.preventDefault();
    setGateError("");
    const response = await studioFetch("/api/studio/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ key }),
    });
    if (!response.ok) {
      const body = (await response.json()) as { error?: string };
      setGateError(body.error ?? "That key does not match.");
      return;
    }
    setKey("");
    await loadFloor();
  }

  async function save(status: Status) {
    setFormError("");
    setSaving(true);
    const colors = draft.colors
      .split(",")
      .map((color) => color.trim())
      .filter(Boolean);
    const payload = {
      ...draft,
      priceInr: Number(draft.priceInr),
      colors,
      status,
    };
    const response = await studioFetch(draft.id ? `/api/studio/products/${draft.id}` : "/api/studio/products", {
      method: draft.id ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = (await response.json()) as { error?: string; product?: Product };
    setSaving(false);
    if (!response.ok || !body.product) {
      setFormError(body.error ?? "The piece was not saved.");
      return;
    }
    setDraft(fromProduct(body.product));
    setConfirmDelete(false);
    await loadFloor();
  }

  async function remove() {
    if (!draft.id) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    const response = await studioFetch(`/api/studio/products/${draft.id}`, { method: "DELETE" });
    if (!response.ok) {
      const body = (await response.json()) as { error?: string };
      setFormError(body.error ?? "The piece was not removed.");
      return;
    }
    setDraft(blankDraft());
    setConfirmDelete(false);
    await loadFloor();
  }

  if (phase === "loading") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <p className="text-sm text-muted-foreground">Opening the studio…</p>
      </div>
    );
  }

  if (phase === "locked") {
    return (
      <div className="mx-auto max-w-xl px-4 py-20">
        <p className="text-[11px] tracking-[0.18em] uppercase">Studio</p>
        <h1 className="font-display mt-3 text-5xl">The key is not set.</h1>
        <p className="mt-4 leading-7 text-muted-foreground">
          Publishing stays locked until a studio key is configured for this shop. Add a secret named STUDIO_KEY, at least 12 characters, then open the studio again. The public drop stays visible either way.
        </p>
      </div>
    );
  }

  if (phase === "gate") {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <p className="text-[11px] tracking-[0.18em] uppercase">Studio</p>
        <h1 className="font-display mt-3 text-5xl">Enter to publish.</h1>
        <form className="mt-8 grid gap-4" onSubmit={enter}>
          <div className="grid gap-2">
            <Label htmlFor="studio-key">Studio key</Label>
            <Input
              id="studio-key"
              type="password"
              autoComplete="current-password"
              value={key}
              onChange={(event) => setKey(event.target.value)}
              className="h-11 rounded-none"
              required
            />
          </div>
          {gateError ? <p className="text-sm text-destructive">{gateError}</p> : null}
          <Button type="submit" className="h-12 rounded-none">
            Enter the studio
          </Button>
        </form>
      </div>
    );
  }

  const cuts = draft.kind === "top" ? TOP_CUTS : PANT_CUTS;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">Studio</p>
          <h1 className="font-display mt-2 text-5xl">Publish a piece</h1>
        </div>
        <div className="flex gap-2">
          <Button variant={tab === "pieces" ? "default" : "outline"} className="rounded-none" onClick={() => setTab("pieces")}>
            Pieces
          </Button>
          <Button variant={tab === "reserves" ? "default" : "outline"} className="rounded-none" onClick={() => setTab("reserves")}>
            Reserves {orders.length ? orders.length : ""}
          </Button>
          <Button
            variant="ghost"
            onClick={async () => {
              await studioFetch("/api/studio/session", { method: "DELETE" });
              setPhase("gate");
            }}
          >
            Lock
          </Button>
        </div>
      </div>

      {tab === "reserves" ? (
        <div className="mt-8">
          {orders.length === 0 ? (
            <p className="border border-border px-6 py-12 text-sm">No reserves yet. They appear here after a bag is submitted.</p>
          ) : (
            <ul className="divide-y divide-border border-y border-border">
              {orders.map((order) => (
                <li key={order.id} className="grid gap-2 py-4 sm:grid-cols-[1fr_auto]">
                  <div>
                    <p className="font-medium">
                      {order.buyerName} · {order.city}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {order.phone}
                      {order.email ? ` · ${order.email}` : ""} ·{" "}
                      {new Intl.DateTimeFormat("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Kolkata",
                      }).format(new Date(order.createdAt))}{" "}
                      IST
                    </p>
                    <ul className="mt-2 text-sm">
                      {order.items.map((item, index) => (
                        <li key={`${order.id}-${index}`}>
                          {item.qty} × {item.name}, size {item.size}
                        </li>
                      ))}
                    </ul>
                    {order.note ? <p className="mt-2 text-sm">“{order.note}”</p> : null}
                  </div>
                  <p className="tabular-nums">{formatInr(order.totalInr)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <form
            className="grid gap-4 border border-border p-5"
            onSubmit={(event) => {
              event.preventDefault();
              void save(draft.status);
            }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-3xl">{draft.id ? "Edit" : "New piece"}</h2>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setDraft(blankDraft());
                  setFormError("");
                  setConfirmDelete(false);
                }}
              >
                Clear
              </Button>
            </div>
            <Field label="Name">
              <Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="h-11 rounded-none" required />
            </Field>
            <Field label="Link name">
              <Input value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} className="h-11 rounded-none" placeholder="Filled from the name if empty" />
            </Field>
            <Field label="Summary">
              <Input value={draft.summary} onChange={(event) => setDraft({ ...draft, summary: event.target.value })} className="h-11 rounded-none" required />
            </Field>
            <Field label="Description">
              <Textarea value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} className="min-h-28 rounded-none" required />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Price, INR">
                <Input inputMode="numeric" value={draft.priceInr} onChange={(event) => setDraft({ ...draft, priceInr: event.target.value })} className="h-11 rounded-none" required />
              </Field>
              <Field label="Cloth study">
                <select
                  value={draft.motif}
                  onChange={(event) => setDraft({ ...draft, motif: event.target.value as Motif })}
                  className="h-11 border border-input bg-transparent px-2 text-sm"
                >
                  {Object.keys(MOTIFS).map((motif) => (
                    <option key={motif} value={motif}>
                      {motif}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Who">
                <select
                  value={draft.audience}
                  onChange={(event) => setDraft({ ...draft, audience: event.target.value as Audience })}
                  className="h-11 border border-input bg-transparent px-2 text-sm"
                >
                  <option value="unisex">Unisex</option>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                </select>
              </Field>
              <Field label="Kind">
                <select
                  value={draft.kind}
                  onChange={(event) => {
                    const kind = event.target.value as Kind;
                    setDraft({
                      ...draft,
                      kind,
                      silhouette: kind === "top" ? TOP_CUTS[0] : PANT_CUTS[0],
                    });
                  }}
                  className="h-11 border border-input bg-transparent px-2 text-sm"
                >
                  <option value="harem-pants">Harem pants</option>
                  <option value="top">Top</option>
                </select>
              </Field>
            </div>
            <Field label="Cut">
              <Input
                list="balsee-cuts"
                value={draft.silhouette}
                onChange={(event) => setDraft({ ...draft, silhouette: event.target.value })}
                className="h-11 rounded-none"
                required
              />
              <datalist id="balsee-cuts">
                {cuts.map((cut) => (
                  <option key={cut} value={cut} />
                ))}
              </datalist>
            </Field>
            <Field label="Cloth">
              <Input
                list="balsee-fabrics"
                value={draft.fabric}
                onChange={(event) => setDraft({ ...draft, fabric: event.target.value })}
                className="h-11 rounded-none"
                required
              />
              <datalist id="balsee-fabrics">
                {SUGGESTED_FABRICS.map((fabric) => (
                  <option key={fabric} value={fabric} />
                ))}
              </datalist>
            </Field>
            <Field label="Colours, separated by commas">
              <Input value={draft.colors} onChange={(event) => setDraft({ ...draft, colors: event.target.value })} className="h-11 rounded-none" required />
            </Field>
            <fieldset>
              <legend className="text-sm">Sizes</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const on = draft.sizes.includes(size);
                  return (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={on}
                      className={`border px-3 py-1.5 text-sm ${on ? "border-foreground bg-foreground text-background" : "border-border"}`}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          sizes: on ? draft.sizes.filter((item) => item !== size) : [...draft.sizes, size],
                        })
                      }
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft.featured}
                onChange={(event) => setDraft({ ...draft, featured: event.target.checked })}
              />
              Feature it in the edit
            </label>
            {formError ? <p className="text-sm text-destructive">{formError}</p> : null}
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" className="rounded-none" disabled={saving} onClick={() => void save("draft")}>
                Save draft
              </Button>
              <Button type="button" className="rounded-none" disabled={saving} onClick={() => void save("published")}>
                {saving ? "Saving…" : "Publish"}
              </Button>
              {draft.id ? (
                <Button type="button" variant="destructive" className="rounded-none" onClick={() => void remove()}>
                  {confirmDelete ? "Confirm delete" : "Delete"}
                </Button>
              ) : null}
            </div>
          </form>
          <div>
            {products.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pieces yet. Publish the first one from the form.</p>
            ) : (
              <ul className="divide-y divide-border border-y border-border">
                {products.map((product) => (
                  <li key={product.id}>
                    <button
                      type="button"
                      className="flex w-full items-start justify-between gap-3 py-3 text-left hover:bg-muted/60"
                      onClick={() => {
                        setDraft(fromProduct(product));
                        setFormError("");
                        setConfirmDelete(false);
                      }}
                    >
                      <span>
                        <span className="block font-medium">{product.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {audienceLabel(product.audience)} · {kindLabel(product.kind)} · {product.silhouette}
                        </span>
                      </span>
                      <span className="flex items-center gap-2">
                        <Badge variant={product.status === "published" ? "default" : "outline"}>{product.status}</Badge>
                        <span className="text-sm tabular-nums">{formatInr(product.priceInr)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-2 text-sm">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
