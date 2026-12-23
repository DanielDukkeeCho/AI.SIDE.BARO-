"use client";
import { useSyncExternalStore } from "react";
import type { CartItem } from "../lib/application.ts";

const KEY = "baro.preview.bag";
const EMPTY: CartItem[] = [];
let cache: { raw: string | null; items: CartItem[] } = { raw: null, items: EMPTY };
const listeners = new Set<() => void>();

function snapshot(): CartItem[] {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { return cache.items; }
  if (raw !== cache.raw) {
    let items = EMPTY;
    try {
      const value: unknown = JSON.parse(raw ?? "[]");
      if (Array.isArray(value)) items = value as CartItem[];
    } catch { /* 읽을 수 없는 값은 빈 판매함으로 본다. */ }
    cache = { raw, items };
  }
  return cache.items;
}

function write(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => { listeners.delete(listener); window.removeEventListener("storage", listener); };
}

export const bag = {
  save(item: CartItem) {
    const items = snapshot();
    write(items.some((i) => i.key === item.key) ? items.map((i) => (i.key === item.key ? item : i)) : [...items, item]);
  },
  remove: (key: string) => write(snapshot().filter((i) => i.key !== key)),
  clear: () => write([]),
  get: (key: string) => snapshot().find((i) => i.key === key),
};

/** 서버 렌더링과 첫 화면에서는 null을 돌려준다. 저장된 값을 읽기 전에 '비어 있음'으로 보이지 않게 하기 위해서다. */
export function useBag(): CartItem[] | null {
  return useSyncExternalStore<CartItem[] | null>(subscribe, snapshot, () => null);
}
