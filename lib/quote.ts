import type { Answers, Question } from "./types.ts";

export type QuoteLine = { questionId: string; label: string; amount: number; consult: boolean };

export type Quote = {
  base: number;
  /** 금액이 바뀌거나 담당자 확인이 필요한 항목만 담는다. */
  lines: QuoteLine[];
  /** 지금까지 고른 상태를 반영한 금액. 0 아래로 내려가지 않는다. */
  total: number;
  /** 담당자가 직접 보고 금액을 정해야 하는 상태가 있으면 true */
  consult: boolean;
  unanswered: string[];
};

export const NONE = "none";

const SHORT: Record<string, string> = {
  scratch: "생활 기스", dent: "찍힘·깨짐", screen: "화면", battery: "배터리 사이클", works: "작동", button: "버튼",
  cable: "케이블", box: "제품 박스", origin: "구매처", upgrade: "업그레이드", sealed: "개봉 여부", hinge: "힌지", account: "NAS 계정",
};

export function calculate(base: number, questions: Question[], answers: Answers): Quote {
  const lines: QuoteLine[] = [];
  const unanswered: string[] = [];
  let sum = base;

  for (const q of questions) {
    const picked = answers[q.id] ?? [];
    if (picked.length === 0) {
      unanswered.push(q.id);
      continue;
    }
    for (const id of picked) {
      const option = q.options.find((o) => o.id === id);
      if (!option) continue;
      sum += option.delta;
      if (option.delta !== 0 || option.consult) {
        lines.push({ questionId: q.id, label: `${SHORT[q.id] ?? q.title} ${option.label}`, amount: option.delta, consult: Boolean(option.consult) });
      }
    }
  }

  return { base, lines, total: Math.max(0, sum), consult: sum <= 0 || lines.some((l) => l.consult), unanswered };
}

export function toggle(question: Question, current: string[] | undefined, optionId: string): string[] {
  if (!question.multi || optionId === NONE) return [optionId];
  const rest = (current ?? []).filter((id) => id !== NONE);
  return rest.includes(optionId) ? rest.filter((id) => id !== optionId) : [...rest, optionId];
}

/** '지난달보다 20,000원 내렸습니다' 같은 시세 변화 문구. 바뀌지 않았으면 null */
export function priceTrend(price: number, lastPrice?: number): string | null {
  if (!lastPrice || lastPrice === price) return null;
  return `지난달보다 ${won(Math.abs(price - lastPrice))} ${price > lastPrice ? "올랐습니다" : "내렸습니다"}`;
}

export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
export const signedWon = (n: number) => `${n > 0 ? "+" : "−"}${Math.abs(n).toLocaleString("ko-KR")}원`;
