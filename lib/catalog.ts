import raw from "../data/catalog.json" with { type: "json" };
import type { Catalog, Family, Product, Question } from "./types.ts";

// 가격의 원본은 기존 관리자다. 지금은 공개 화면에서 떠 둔 사본을 읽고,
// 기존 API를 연결할 때 이 파일의 함수 안쪽만 바꾼다.
const catalog = raw as Catalog;

const families = new Map(catalog.families.map((f) => [f.slug, f]));
const products = new Map(catalog.products.map((p) => [p.id, p]));

export const capturedAt = catalog.capturedAt;

export type Listing = { product: Product; family: Family };

export function isSellable(product: Product): boolean {
  return !product.halted && product.price > 0;
}

const newestFirst = (a: Product, b: Product) =>
  Number(isSellable(b)) - Number(isSellable(a)) || b.year - a.year || b.price - a.price || a.id - b.id;

export function listFamilies(): (Family & { topPrice: number })[] {
  return catalog.families
    .map((f) => ({
      ...f,
      topPrice: Math.max(0, ...catalog.products.filter((p) => p.family === f.slug && isSellable(p)).map((p) => p.price)),
    }))
    .filter((f) => f.topPrice > 0);
}

export function getFamily(slug: string): Family | undefined {
  return families.get(slug);
}

export type Group = { name: string; year: number; topPrice: number; count: number; sellable: boolean };

export function listGroups(family: string): Group[] {
  const groups = new Map<string, Group>();
  for (const p of catalog.products) {
    if (p.family !== family) continue;
    const g = groups.get(p.group) ?? { name: p.group, year: p.year, topPrice: 0, count: 0, sellable: false };
    g.count += 1;
    g.year = Math.max(g.year, p.year);
    if (isSellable(p)) {
      g.sellable = true;
      g.topPrice = Math.max(g.topPrice, p.price);
    }
    groups.set(p.group, g);
  }
  return [...groups.values()].sort(
    (a, b) => Number(b.sellable) - Number(a.sellable) || b.year - a.year || b.topPrice - a.topPrice,
  );
}

export function listProducts(family: string, group: string): Product[] {
  return catalog.products.filter((p) => p.family === family && p.group === group).sort(newestFirst);
}

export function getProduct(id: number): (Listing & { questions: Question[] }) | undefined {
  const product = products.get(id);
  const family = product && families.get(product.family);
  if (!product || !family) return undefined;
  return { product, family, questions: catalog.questionSets[product.questions] ?? [] };
}

// 검색 ---------------------------------------------------------------

const KOREAN: [RegExp, string][] = [
  [/pro/g, "프로"], [/max/g, "맥스"], [/plus/g, "플러스"], [/mini/g, "미니"],
  [/ultra/g, "울트라"], [/air/g, "에어"], [/lte|5g|cellular/g, "셀룰러"], [/wifi/g, "와이파이"],
];
const ALIASES: [RegExp, string][] = [
  [/맥프로?(?!로)/g, "맥북프로"], [/맥에어/g, "맥북에어"], [/갤탭/g, "갤럭시탭"], [/갤워치/g, "갤럭시워치"],
  [/아패/g, "아이패드"], [/나스/g, "nas"], [/엘지/g, "lg"], [/애플워치/g, "애플워치"],
];

const squash = (s: string) => s.toLowerCase().replace(/[\s,()/]+/g, "");
const toKorean = (s: string) => KOREAN.reduce((acc, [re, to]) => acc.replace(re, to), s);

const index = catalog.products.map((product) => {
  const family = families.get(product.family)!;
  const text = squash([family.label, family.alias, product.group, product.spec, product.name, product.code ?? "", product.year].join(" | "));
  return { product, family, title: toKorean(squash(`${family.label}|${product.group}|${product.name}`)), text: `${text}|${toKorean(text)}` };
});

/** 숫자로 시작하거나 끝나는 검색어는 숫자 경계를 지킨다. '14'가 '2014'에 걸리지 않게 하기 위해서다. */
function has(text: string, token: string): boolean {
  let at = text.indexOf(token);
  while (at !== -1) {
    const before = text[at - 1] ?? "";
    const after = text[at + token.length] ?? "";
    const clipped = (/^\d/.test(token) && /\d/.test(before)) || (/\d$/.test(token) && /\d/.test(after));
    if (!clipped) return true;
    at = text.indexOf(token, at + 1);
  }
  return false;
}

function match(tokens: string[]): Listing[] {
  if (tokens.length === 0) return [];
  return index
    .filter((e) => tokens.every((t) => has(e.text, t)))
    .map((e) => ({ e, score: tokens.filter((t) => has(e.title, toKorean(t))).length }))
    .sort((a, b) =>
      Number(isSellable(b.e.product)) - Number(isSellable(a.e.product)) || b.score - a.score || newestFirst(a.e.product, b.e.product))
    .map(({ e }) => ({ product: e.product, family: e.family }));
}

export function search(query: string, limit = 60): Listing[] {
  const normalized = ALIASES.reduce((q, [re, to]) => q.replace(re, to), query.toLowerCase().slice(0, 80));
  const words = normalized.split(/[\s,()/]+/).filter(Boolean);
  const direct = match(words);
  if (direct.length > 0) return direct.slice(0, limit);
  // '아이폰15프로'처럼 붙여 쓴 검색어는 한글과 영문·숫자를 나눠 다시 찾는다.
  return match(words.flatMap((w) => w.match(/[a-z0-9.-]+|[가-힣]+/g) ?? [])).slice(0, limit);
}
