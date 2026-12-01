"use client";

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import type { Kind, Motif } from "@/lib/wardrobe";

export type BagLine = {
  productId: string;
  slug: string;
  name: string;
  priceInr: number;
  size: string;
  motif: Motif;
  kind: Kind;
  silhouette: string;
  qty: number;
};

type BagContextValue = {
  lines: BagLine[];
  count: number;
  add: (line: Omit<BagLine, "qty">) => void;
  setQty: (productId: string, size: string, qty: number) => void;
  remove: (productId: string, size: string) => void;
  clear: () => void;
};

const BagContext = createContext<BagContextValue | null>(null);
const STORAGE = "balsee-bag";
const empty: BagLine[] = [];
let snapshot: BagLine[] = empty;
let loaded = false;
const listeners = new Set<() => void>();

function readStored() {
  try {
    const stored = localStorage.getItem(STORAGE);
    if (!stored) return empty;
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return empty;
    const lines = parsed.filter(isLine);
    return lines.length ? lines : empty;
  } catch {
    return empty;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  if (!loaded) {
    loaded = true;
    snapshot = readStored();
  }
  return snapshot;
}

function getServerSnapshot() {
  return empty;
}

function commit(next: BagLine[]) {
  snapshot = next.length ? next : empty;
  loaded = true;
  localStorage.setItem(STORAGE, JSON.stringify(snapshot));
  listeners.forEach((listener) => listener());
}

export function BagProvider({ children }: { children: ReactNode }) {
  const lines = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const value = useMemo<BagContextValue>(
    () => ({
      lines,
      count: lines.reduce((sum, line) => sum + line.qty, 0),
      add: (line) => {
        const current = getSnapshot();
        const index = current.findIndex((item) => item.productId === line.productId && item.size === line.size);
        if (index === -1) {
          commit([...current, { ...line, qty: 1 }]);
          return;
        }
        commit(current.map((item, itemIndex) => (itemIndex === index ? { ...item, qty: Math.min(4, item.qty + 1) } : item)));
      },
      setQty: (productId, size, qty) => {
        commit(
          getSnapshot().flatMap((item) => {
            if (item.productId !== productId || item.size !== size) return [item];
            if (qty < 1) return [];
            return [{ ...item, qty: Math.min(4, qty) }];
          }),
        );
      },
      remove: (productId, size) => {
        commit(getSnapshot().filter((item) => item.productId !== productId || item.size !== size));
      },
      clear: () => commit([]),
    }),
    [lines],
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag() {
  const value = useContext(BagContext);
  if (!value) throw new Error("Bag is unavailable");
  return value;
}

function isLine(value: unknown): value is BagLine {
  if (!value || typeof value !== "object") return false;
  const line = value as BagLine;
  return (
    typeof line.productId === "string" &&
    typeof line.slug === "string" &&
    typeof line.name === "string" &&
    typeof line.priceInr === "number" &&
    typeof line.size === "string" &&
    typeof line.motif === "string" &&
    typeof line.kind === "string" &&
    typeof line.silhouette === "string" &&
    typeof line.qty === "number"
  );
}
