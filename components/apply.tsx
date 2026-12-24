"use client";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { accessoryOptions, deliveryLabel, deliveryOptions, emptyForm, formatPhone, needsSystemPhoto, validate, type ApplicationForm, type FormErrors, type Order } from "../lib/application.ts";
import { gateway } from "../lib/gateway.ts";
import { won } from "../lib/quote.ts";
import { company, LIVE_SITE } from "../lib/site.ts";
import { bag, useBag } from "./bag-store.ts";
import { SumTotal } from "./cart.tsx";
import { Photos } from "./photos.tsx";

const BANKS = ["KB국민", "신한", "우리", "하나", "NH농협", "IBK기업", "카카오뱅크", "토스뱅크", "케이뱅크", "SC제일", "우체국", "새마을금고", "신협", "부산", "iM뱅크", "광주", "전북", "경남", "제주", "수협"];
const SAMPLE: ApplicationForm = { ...emptyForm, name: "홍길동", phone: "010-0000-0000", delivery: "parcel", owner: true, unlocked: true, privacy: true };

export function Apply() {
  const items = useBag();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState<Order | null>(null);
  const root = useRef<HTMLFormElement>(null);

  if (done) return <Done order={done} />;
  if (items === null) return <p className="muted" role="status">신청서를 불러오고 있습니다.</p>;
  if (items.length === 0) {
    return <div className="card empty"><h1>신청할 기기가 없습니다</h1><p className="muted">먼저 기기를 조회해 판매함에 담아 주세요.</p><Link className="btn" href="/find">가격 조회하기</Link></div>;
  }

  const set = <K extends keyof ApplicationForm>(key: K, value: ApplicationForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(form, items);
    setErrors(found);
    const first = Object.keys(emptyForm).find((k) => found[k as keyof FormErrors]);
    if (first) { root.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return; }
    setBusy(true); setFailed(false);
    try {
      const order = await gateway.submit(form, items);
      setDone(order); bag.clear(); window.scrollTo({ top: 0, behavior: "instant" });
    } catch { setFailed(true); } finally { setBusy(false); }
  };

  const text = (key: "name" | "phone" | "address" | "account" | "holder", label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Field id={key} label={label} error={errors[key]}>
      <input id={key} name={key} value={form[key]} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `${key}-err` : undefined}
        onChange={(e) => set(key, key === "phone" ? formatPhone(e.target.value) : e.target.value)} {...props} />
    </Field>
  );
  const check = (key: "owner" | "unlocked" | "privacy", label: ReactNode) => (
    <div>
      <label className="check"><input type="checkbox" name={key} checked={form[key]} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `${key}-err` : undefined} onChange={(e) => set(key, e.target.checked)} /><span>{label}</span></label>
      {errors[key] && <p className="err" id={`${key}-err`} style={{ marginLeft: 34 }}>{errors[key]}</p>}
    </div>
  );

  return (
    <>
      <div className="page-head"><h1>판매 신청</h1></div>
      <form ref={root} className="quote" onSubmit={submit} noValidate>
        <div className="form">
          <p className="notice">시험판입니다. 실제 개인정보를 적지 마세요. 입력한 내용은 이 브라우저 밖으로 나가지 않습니다. <button type="button" className="link" onClick={() => { setForm((f) => ({ ...SAMPLE, accessories: f.accessories, memo: f.memo })); setErrors({}); }}>예시 정보로 채우기</button></p>
          <section>
            <h2>신청하는 분</h2>
            <div className="two">
              {text("name", "이름", { autoComplete: "name", placeholder: "홍길동" })}
              {text("phone", "휴대전화", { autoComplete: "tel", inputMode: "tel", placeholder: "010-0000-0000" })}
            </div>
          </section>
          <fieldset>
            <section>
              <legend className="sr">보내는 방법</legend>
              <h2>보내는 방법</h2>
              <div className="stack">
                {deliveryOptions(items).map((d) => (
                  <label key={d.id} className="radio">
                    <input type="radio" name="delivery" value={d.id} checked={form.delivery === d.id} aria-describedby={errors.delivery ? "delivery-err" : undefined} onChange={() => set("delivery", d.id)} />
                    <span><b>{d.label}</b><br /><span className="small muted">{d.description}</span></span>
                  </label>
                ))}
                {errors.delivery && <p className="err" id="delivery-err">{errors.delivery}</p>}
                {form.delivery === "parcel" && items.some((i) => i.family === "imac") && <p className="notice">아이맥은 제품 박스에 넣어야 택배로 보낼 수 있습니다.</p>}
              </div>
              {form.delivery === "box" && text("address", "바로박스를 받을 주소", { autoComplete: "street-address" })}
            </section>
          </fieldset>
          <section>
            <div><h2>입금받을 계좌</h2><p className="muted small">지금 적지 않으면 금액을 확정할 때 다시 여쭤봅니다.</p></div>
            <div className="two">
              <Field id="bank" label="은행" error={errors.bank}>
                <select id="bank" name="bank" value={form.bank} aria-invalid={Boolean(errors.bank)} aria-describedby={errors.bank ? "bank-err" : undefined} onChange={(e) => set("bank", e.target.value)}>
                  <option value="">나중에 입력</option>{BANKS.map((b) => <option key={b}>{b}</option>)}
                </select>
              </Field>
              {text("account", "계좌번호", { inputMode: "numeric", autoComplete: "off" })}
            </div>
            {text("holder", "예금주", { autoComplete: "off", placeholder: "신청자와 같은 이름" })}
          </section>
          {accessoryOptions(items).length > 0 && (
            <fieldset>
              <section>
                <legend className="sr">함께 팔 액세서리</legend>
                <div><h2>함께 팔 액세서리</h2><p className="muted small">있는 것을 모두 골라 주세요. 금액은 담당자가 따로 안내합니다.</p></div>
                <div className="choices" style={{ paddingTop: 0 }}>
                  {accessoryOptions(items).map((a) => (
                    <label key={a} className="choice">
                      <input type="checkbox" checked={form.accessories.includes(a)} onChange={(e) => set("accessories", e.target.checked ? [...form.accessories, a] : form.accessories.filter((x) => x !== a))} />
                      <span>{a}</span>
                    </label>
                  ))}
                </div>
              </section>
            </fieldset>
          )}
          {needsSystemPhoto(items) && (
            <section>
              <div><h2>‘이 Mac에 관하여’ 사진 (선택)</h2><p className="muted small">화면 왼쪽 위 Apple 메뉴에서 ‘이 Mac에 관하여’를 열고 찍어 주세요. 사양을 바로 확인할 수 있어 검수가 빨라집니다.</p></div>
              <Photos label="이 Mac에 관하여 사진" max={items.length} />
            </section>
          )}
          <section>
            <Field id="memo" label="전할 말 (선택)">
              <textarea id="memo" name="memo" value={form.memo} maxLength={500} placeholder="수리 이력이나 남은 보증 기간이 있으면 적어 주세요." onChange={(e) => set("memo", e.target.value)} />
            </Field>
          </section>
          <section>
            <h2>확인과 동의</h2>
            {check("owner", "본인 소유 기기이며 도난품이나 분실물이 아닙니다.")}
            {check("unlocked", "보내기 전에 자료를 백업하고 초기화하며, 비밀번호와 활성화 잠금을 풀겠습니다.")}
            {check("privacy", <>매입 상담과 입금에 필요한 개인정보 수집에 동의합니다. <a className="link" href={`${LIVE_SITE}/policy`} target="_blank" rel="noreferrer">처리방침 보기</a></>)}
          </section>
        </div>
        <aside>
          <div className="card">
            <h2>모두 {items.length}대</h2>
            <dl className="rows">{items.map((i) => <div key={i.key}><dt>{i.name}</dt><dd>{i.consult ? "담당자 확인" : won(i.total)}</dd></div>)}</dl>
            <SumTotal items={items} />
            <button className="btn full" style={{ marginTop: 20 }} disabled={busy}>{busy ? "신청하는 중" : "판매 신청하기"}</button>
            {Object.values(errors).some(Boolean) && <p className="err" role="alert" style={{ marginTop: 12 }}>빨간색으로 표시된 항목을 확인해 주세요.</p>}
            {failed && <p className="err" role="alert" style={{ marginTop: 12 }}>신청을 저장하지 못했습니다. 브라우저의 저장 공간 설정을 확인하고 다시 시도해 주세요.</p>}
          </div>
        </aside>
      </form>
    </>
  );
}

export function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return <div className="field"><label htmlFor={id}>{label}</label>{children}{error && <p className="err" id={`${id}-err`}>{error}</p>}</div>;
}

export function Done({ order }: { order: Order }) {
  const next: Record<NonNullable<Order["delivery"]>, string> = {
    box: "바로박스를 받으면 기기를 넣어 다시 보내 주세요.",
    parcel: `기기를 포장해 착불로 보내 주세요. 받는 곳은 ${company.address}입니다.`,
    quick: `퀵 기사님께 받는 곳을 알려 주세요. 주소는 ${company.address}입니다.`,
    visit: `평일 11시부터 18시 사이에 들러 주세요. 주소는 ${company.address}입니다.`,
  };
  return (
    <div className="narrow" style={{ width: "100%" }}>
      <div className="page-head"><h1>신청서를 다 썼습니다</h1><p className="muted">시험판이라 실제로 접수되지는 않았습니다. 정식 서비스에서는 아래 내용이 문자로도 발송됩니다.</p></div>
      <div className="slip">
        <div className="slip-head"><b>신청번호 <span className="num">{order.number}</span></b><span className="muted">{deliveryLabel(order.delivery)}</span></div>
        <div className="slip-body">
          <dl className="rows" style={{ marginTop: 0 }}>{order.items.map((i) => <div key={i.key}><dt>{i.name}</dt><dd>{i.consult ? "담당자 확인" : won(i.total)}</dd></div>)}</dl>
          {order.accessories && order.accessories.length > 0 && <p className="note">함께 팔 액세서리: {order.accessories.join(", ")}</p>}
          <SumTotal items={order.items} />
        </div>
      </div>
      <h2 style={{ margin: "36px 0 8px" }}>이제 하실 일</h2>
      <p>{order.consult || !order.delivery ? "담당자가 먼저 연락드려 상태를 확인합니다. 그다음 기기를 보내 주세요." : next[order.delivery]}</p>
      <div className="actions" style={{ marginTop: 24 }}><Link className="btn" href={`/track?number=${order.number}`}>진행 조회</Link><Link className="btn line" href="/">첫 화면으로</Link></div>
    </div>
  );
}
