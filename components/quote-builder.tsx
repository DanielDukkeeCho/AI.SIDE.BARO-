"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { calculate, NONE, signedWon, toggle, won } from "../lib/quote.ts";
import type { Answers, DeviceKind, Question } from "../lib/types.ts";
import { bag } from "./bag-store.ts";
import { Slip } from "./slip.tsx";

const HINTS: Record<string, string> = {
  screen: "흰 화면과 검은 화면을 띄워 점이나 얼룩이 있는지 살펴보세요.",
  upgrade: "해당하는 것을 모두 골라 주세요.",
  account: "보내기 전에 계정을 해지해 주세요.",
};
const batteryHint = (kind: DeviceKind) =>
  kind === "laptop" ? "Mac의 ‘시스템 리포트’에서 ‘전원’을 열면 사이클 수가 나옵니다." : "설정의 배터리 항목에서 확인하세요. 나오지 않으면 가장 가까울 것 같은 항목을 골라 주세요.";

type Props = {
  product: { id: number; name: string; detail: string; price: number; family: string; kind: DeviceKind };
  questions: Question[];
  capturedAt: string;
  editKey?: string;
};

export function QuoteBuilder({ product, questions, capturedAt, editKey }: Props) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>({});
  const [checked, setChecked] = useState(false);
  const form = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = editKey ? bag.get(editKey) : undefined;
    if (saved?.productId === product.id) setAnswers(saved.answers);
  }, [editKey, product.id]);

  const quote = calculate(product.price, questions, answers);
  const left = quote.unanswered.length;
  const boxRequired = product.family === "imac";

  const submit = () => {
    if (left > 0) {
      setChecked(true);
      const target = form.current?.querySelector<HTMLElement>(`[data-q="${quote.unanswered[0]}"]`);
      target?.scrollIntoView({ block: "start" });
      target?.querySelector("input")?.focus({ preventScroll: true });
      return;
    }
    bag.save({
      key: editKey ?? crypto.randomUUID(), productId: product.id, name: product.name, detail: product.detail, family: product.family, kind: product.kind,
      base: product.price, lines: quote.lines, total: quote.total, consult: quote.consult, answers,
    });
    router.push("/cart");
  };
  const label = left > 0 ? `${left}개 질문 남음` : editKey ? "수정한 견적 저장" : "판매함에 담기";

  return (
    <div className="quote">
      <div ref={form}>
        {questions.length === 0 && <p className="notice info">이 모델은 아직 상태별 금액 기준이 없습니다. 최고 매입가로 신청하고, 정확한 금액은 검수 후 안내받으세요.</p>}
        {questions.map((q) => {
          const options = q.multi ? [...q.options, { id: NONE, label: "없음", delta: 0 }] : q.options;
          const hint = q.id === "battery" ? batteryHint(product.kind) : q.id === "box" && boxRequired ? "택배로 보내려면 제품 박스가 꼭 필요합니다." : HINTS[q.id];
          return (
            <fieldset key={q.id} data-q={q.id} className={checked && quote.unanswered.includes(q.id) ? "question missing" : "question"}>
              <legend>{q.title}</legend>
              {hint && <p className="hint">{hint}</p>}
              <div className="choices">
                {options.map((o) => (
                  <label key={o.id} className="choice">
                    <input
                      type={q.multi ? "checkbox" : "radio"} name={q.id} checked={answers[q.id]?.includes(o.id) ?? false}
                      onChange={() => setAnswers((a) => ({ ...a, [q.id]: toggle(q, a[q.id], o.id) }))}
                    />
                    <span>{o.label}{"consult" in o && o.consult ? <small>담당자 확인</small> : o.delta !== 0 && <small>{signedWon(o.delta)}</small>}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>

      <aside>
        <Slip
          title="매입 견적서" aside={`${capturedAt.replaceAll("-", ".")} 시세`} name={product.name} base={quote.base} lines={quote.lines} total={quote.total} consult={quote.consult}
          totalLabel={left > 0 ? "지금까지" : "예상 매입가"}
          note={quote.consult ? "고르신 상태는 사진이나 실물을 봐야 금액을 정할 수 있습니다. 신청하시면 담당자가 먼저 연락드립니다." : "실제 상태가 다르거나 시세가 바뀌면 검수 후 금액이 달라질 수 있습니다."}
        />
        <button type="button" className="btn full" onClick={submit}>{label}</button>
      </aside>

      <div className="dock">
        <div><span className="small muted">{left > 0 ? "지금까지" : "예상 매입가"}</span><strong className="num">{quote.consult ? "담당자 확인" : won(quote.total)}</strong></div>
        <button type="button" className="btn" onClick={submit}>{label}</button>
      </div>
    </div>
  );
}
