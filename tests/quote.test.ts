import assert from "node:assert/strict";
import { test } from "node:test";
import raw from "../data/catalog.json" with { type: "json" };
import { getProduct, isSellable, listFamilies, listGroups, listProducts, search } from "../lib/catalog.ts";
import { calculate, NONE, priceTrend, toggle } from "../lib/quote.ts";
import type { Answers, Catalog } from "../lib/types.ts";

const catalog = raw as Catalog;
const macbook = search("맥북 프로 14인치 2023 M2 PRO 실버 기본형")[0]!;
const { product, questions } = getProduct(macbook.product.id)!;

const best = (over: Answers = {}): Answers => ({
  ...Object.fromEntries(questions.map((q) => [q.id, [q.options[0]!.id]])),
  ...over,
});
const option = (q: string, label: string) => questions.find((x) => x.id === q)!.options.find((o) => o.label === label)!.id;

test("상태가 모두 좋으면 최고 매입가 그대로다", () => {
  const quote = calculate(product.price, questions, best());
  assert.equal(quote.total, 1050000);
  assert.deepEqual(quote.lines, []);
  assert.deepEqual(quote.unanswered, []);
  assert.equal(quote.consult, false);
});

test("차감 항목이 금액 근거로 남는다", () => {
  const quote = calculate(product.price, questions, best({ scratch: [option("scratch", "약간")], cable: [option("cable", "없음")] }));
  assert.equal(quote.total, 1050000 - 20000 - 100000);
  assert.deepEqual(quote.lines.map((l) => l.amount), [-20000, -100000]);
});

test("담당자 확인 항목은 금액 차감이 0이어도 표시한다", () => {
  const quote = calculate(product.price, questions, best({ screen: [option("screen", "깨짐")] }));
  assert.equal(quote.consult, true);
  assert.equal(quote.total, 1050000);
});

test("차감이 매입가보다 크면 0원에서 멈추고 담당자 확인으로 넘긴다", () => {
  const quote = calculate(50000, questions, best({ dent: [option("dent", "심각")] }));
  assert.equal(quote.total, 0);
  assert.equal(quote.consult, true);
});

test("여러 개 고르는 질문은 '없음'과 함께 고를 수 없다", () => {
  const q = { id: "upgrade", title: "", multi: true, options: [] };
  assert.deepEqual(toggle(q, [NONE], "0"), ["0"]);
  assert.deepEqual(toggle(q, ["0"], "1"), ["0", "1"]);
  assert.deepEqual(toggle(q, ["0", "1"], NONE), [NONE]);
});

test("검색은 줄임말, 붙여 쓰기, 한글 표기를 이해한다", () => {
  const top = (q: string) => search(q)[0]?.product;
  assert.equal(top("맥프 14")?.family, "macbook-pro");
  assert.match(top("맥프 14")!.group, /^14인치/);
  assert.equal(top("아이폰15프로")?.group.startsWith("아이폰 15 Pro"), true);
  assert.equal(top("iphone 13 mini")?.group, "아이폰 13 Mini");
  assert.equal(top("MPHH3KH/A")?.id, product.id);
  assert.equal(top("갤탭 s7")?.family, "galaxy-tab");
  assert.deepEqual(search("없는제품"), []);
  assert.deepEqual(search("   "), []);
});

test("카탈로그의 모든 제품을 분류를 따라가 찾을 수 있다", () => {
  let reached = 0;
  for (const f of catalog.families) for (const g of listGroups(f.slug)) reached += listProducts(f.slug, g.name).length;
  assert.equal(reached, catalog.products.length);
  assert.equal(new Set(catalog.products.map((p) => p.id)).size, catalog.products.length);
  assert.ok(listFamilies().length > 10);
});

test("질문 묶음은 선택지와 id가 겹치지 않는다", () => {
  for (const p of catalog.products) assert.ok(catalog.questionSets[p.questions], p.name);
  for (const set of Object.values(catalog.questionSets)) {
    assert.equal(new Set(set.map((q) => q.id)).size, set.length);
    for (const q of set) assert.ok(q.options.length >= 1);
  }
  assert.equal(catalog.products.some((p) => p.halted && isSellable(p)), false);
});

test("지난달과 달라진 가격만 알려 준다", () => {
  assert.equal(priceTrend(280000, 300000), "지난달보다 20,000원 내렸습니다");
  assert.equal(priceTrend(300000, 280000), "지난달보다 20,000원 올랐습니다");
  assert.equal(priceTrend(300000), null);
  assert.equal(priceTrend(300000, 300000), null);
});
