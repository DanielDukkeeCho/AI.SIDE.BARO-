import type { QuoteLine } from "../lib/quote.ts";
import { signedWon, won } from "../lib/quote.ts";

type Props = { title: string; aside?: string; name: string; base: number; lines: QuoteLine[]; total: number; consult: boolean; totalLabel?: string; note?: string };

export function Slip({ title, aside, name, base, lines, total, consult, totalLabel = "예상 매입가", note }: Props) {
  return (
    <div className="slip">
      <div className="slip-head"><b>{title}</b>{aside && <span className="muted">{aside}</span>}</div>
      <div className="slip-body">
        <p className="slip-name">{name}</p>
        <dl className="rows">
          <div><dt>최고 매입가</dt><dd>{base > 0 ? won(base) : "담당자 확인"}</dd></div>
          {lines.map((l) => (
            <div key={l.questionId + l.label} className={l.consult ? "consult" : undefined}>
              <dt>{l.label}</dt><dd>{l.consult ? "담당자 확인" : signedWon(l.amount)}</dd>
            </div>
          ))}
        </dl>
        <Total label={totalLabel} total={total} consult={consult} />
        {note && <p className="note">{note}</p>}
      </div>
    </div>
  );
}

export function Total({ label, total, consult }: { label: string; total: number; consult: boolean }) {
  return (
    <p className="total" aria-live="polite">
      <span>{label}</span>
      {consult ? <strong className="text">담당자 확인 후 안내</strong> : <strong>{won(total)}</strong>}
    </p>
  );
}
