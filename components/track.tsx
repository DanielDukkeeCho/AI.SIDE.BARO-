"use client";
import { useState } from "react";
import { deliveryLabel, formatPhone, STATUSES, type Order } from "../lib/application.ts";
import { gateway, SAMPLE } from "../lib/gateway.ts";
import { won } from "../lib/quote.ts";
import { SumTotal } from "./cart.tsx";

const EXPLAIN: Record<Order["status"], string> = {
  "접수": "신청 내용을 확인하고 있습니다.", "입고 대기": "기기가 도착하기를 기다리고 있습니다.", "검수": "기기가 도착해 상태를 확인하고 있습니다. 끝나면 금액을 알려 드립니다.",
  "금액 확정": "검수가 끝났습니다. 다음 영업일 오후 6시까지 입금합니다.", "입금 완료": "입금을 마쳤습니다. 이용해 주셔서 감사합니다.", "취소": "취소된 신청입니다.",
};

export function Track({ initial }: { initial: string }) {
  const [number, setNumber] = useState(initial);
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<Order | null | undefined>();

  const look = async (n: string, p: string) => setOrder((await gateway.find(n, p)) ?? null);
  const at = order ? STATUSES.findIndex((s) => s === order.status) : -1;

  return (
    <>
      <form className="card form" style={{ gap: 18 }} onSubmit={(e) => { e.preventDefault(); void look(number, phone); }}>
        <div className="two">
          <div className="field"><label htmlFor="number">신청번호</label><input id="number" required value={number} placeholder="B261223-0000" autoComplete="off" onChange={(e) => setNumber(e.target.value)} /></div>
          <div className="field"><label htmlFor="phone">휴대전화</label><input id="phone" required value={phone} placeholder="010-0000-0000" inputMode="tel" autoComplete="tel" onChange={(e) => setPhone(formatPhone(e.target.value))} /></div>
        </div>
        <div className="actions" style={{ alignItems: "center", gap: 20 }}>
          <button className="btn">조회하기</button>
          <button type="button" className="link" onClick={() => { setNumber(SAMPLE.number); setPhone(SAMPLE.phone); void look(SAMPLE.number, SAMPLE.phone); }}>예시 신청 보기</button>
        </div>
      </form>
      <div aria-live="polite" style={{ marginTop: 28 }}>
        {order === null && <p className="notice">일치하는 신청이 없습니다. 번호를 다시 확인해 주세요. 시험판에서는 이 브라우저에서 신청한 내용만 조회할 수 있습니다.</p>}
        {order && (
          <div className="slip">
            <div className="slip-head"><b>신청번호 <span className="num">{order.number}</span></b><span className="muted">{deliveryLabel(order.delivery)}</span></div>
            <div className="slip-body">
              {at >= 0 && <ol className="progress">{STATUSES.map((s, i) => <li key={s} className={i < at ? "done" : i === at ? "now" : undefined} aria-current={i === at ? "step" : undefined}>{s}</li>)}</ol>}
              <p>{EXPLAIN[order.status]}</p>
              <dl className="rows" style={{ marginTop: 20 }}>{order.items.map((i) => <div key={i.key}><dt>{i.name}</dt><dd>{i.consult ? "담당자 확인" : won(i.total)}</dd></div>)}</dl>
              <SumTotal items={order.items} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
