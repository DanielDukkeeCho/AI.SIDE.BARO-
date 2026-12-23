"use client";
import Link from "next/link";
import type { CartItem } from "../lib/application.ts";
import { bag, useBag } from "./bag-store.ts";
import { Slip, Total } from "./slip.tsx";

export function Cart() {
  const items = useBag();
  if (items === null) return <p className="muted" role="status">판매함을 불러오고 있습니다.</p>;
  if (items.length === 0) {
    return (
      <div className="card empty">
        <h2>아직 담은 기기가 없습니다</h2>
        <p className="muted">기기를 조회하고 상태를 고르면 여기에 견적서가 모입니다.</p>
        <Link className="btn" href="/find">가격 조회하기</Link>
      </div>
    );
  }
  return (
    <div className="quote">
      <ul className="stack">
        {items.map((i) => (
          <li key={i.key}>
            <Slip title="매입 견적서" name={i.name} base={i.base} lines={i.lines} total={i.total} consult={i.consult} note={i.detail} />
            <div className="actions" style={{ padding: "12px 22px 20px", gap: 20 }}>
              <Link className="link" href={`/quote/${i.productId}?edit=${i.key}`} aria-label={`${i.name} 상태 수정`}>상태 수정</Link>
              <button type="button" className="link" onClick={() => bag.remove(i.key)} aria-label={`${i.name} 판매함에서 빼기`}>빼기</button>
            </div>
          </li>
        ))}
      </ul>
      <aside>
        <div className="card">
          <h2>모두 {items.length}대</h2>
          <SumTotal items={items} />
          <div className="stack" style={{ marginTop: 20 }}>
            <Link className="btn full" href="/apply">판매 신청하기</Link>
            <Link className="btn line full" href="/find">기기 더 담기</Link>
          </div>
        </div>
      </aside>
    </div>
  );
}

/** 담당자 확인이 필요한 기기는 합계에서 빼고 몇 대인지 따로 알린다. */
export function SumTotal({ items }: { items: CartItem[] }) {
  const consult = items.filter((i) => i.consult).length;
  const known = items.reduce((sum, i) => (i.consult ? sum : sum + i.total), 0);
  return (
    <>
      <Total label="예상 합계" total={known} consult={consult === items.length} />
      {consult > 0 && consult < items.length && <p className="note">담당자가 확인할 기기 {consult}대는 합계에 넣지 않았습니다.</p>}
    </>
  );
}
