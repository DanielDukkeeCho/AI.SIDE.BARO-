"use client";
import { useRef, useState } from "react";
import { emptyRequest, formatPhone, MAX_PHOTOS, validateRequest, type Order, type RequestForm } from "../lib/application.ts";
import { gateway } from "../lib/gateway.ts";
import { company, LIVE_SITE } from "../lib/site.ts";
import { Done, Field } from "./apply.tsx";
import { Photos } from "./photos.tsx";

export function Request({ model }: { model: string }) {
  const [form, setForm] = useState<RequestForm>({ ...emptyRequest, model });
  const [errors, setErrors] = useState<ReturnType<typeof validateRequest>>({});
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState<Order | null>(null);
  const root = useRef<HTMLFormElement>(null);
  if (done) return <Done order={done} />;

  const set = (key: keyof RequestForm, value: string | boolean) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateRequest(form);
    setErrors(found);
    const first = Object.keys(emptyRequest).find((k) => found[k as keyof RequestForm]);
    if (first) { root.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return; }
    setFailed(false);
    try { setDone(await gateway.request(form)); window.scrollTo({ top: 0, behavior: "instant" }); } catch { setFailed(true); }
  };
  const props = (key: Exclude<keyof RequestForm, "privacy">) => ({
    id: key, name: key, value: form[key], "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `${key}-err` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, key === "phone" ? formatPhone(e.target.value) : e.target.value),
  });

  return (
    <>
      <div className="page-head"><h1>모델명으로 문의</h1><p className="muted">조회되지 않는 기기는 아는 만큼만 적어 주세요. 담당자가 금액을 알려 드립니다.</p></div>
      <form ref={root} className="form" onSubmit={submit} noValidate>
        <p className="notice">시험판입니다. 실제 개인정보를 적지 마세요. 입력한 내용은 이 브라우저 밖으로 나가지 않습니다. <button type="button" className="link" onClick={() => { setErrors({}); setForm((f) => ({ model: f.model || "갤럭시 Z 플립", description: "256GB, 생활 기스 조금 있음", wish: "300,000", name: "홍길동", phone: "010-0000-0000", privacy: true })); }}>예시 정보로 채우기</button></p>
        <section>
          <h2>팔 기기</h2>
          <Field id="model" label="모델명" error={errors.model}><input {...props("model")} placeholder="갤럭시 Z 플립" /></Field>
          <Field id="description" label="사양과 상태" error={errors.description}><textarea {...props("description")} maxLength={1000} placeholder="용량, 색상, 구매한 해, 고장이나 흠집" /></Field>
          <Field id="wish" label="희망 가격 (선택)"><input {...props("wish")} inputMode="numeric" placeholder="원" maxLength={15} /></Field>
          <div className="field"><span className="label">사진 (선택)</span><Photos label="기기 사진" max={MAX_PHOTOS} /></div>
        </section>
        <section>
          <h2>연락받을 분</h2>
          <div className="two">
            <Field id="name" label="이름" error={errors.name}><input {...props("name")} autoComplete="name" placeholder="홍길동" /></Field>
            <Field id="phone" label="휴대전화" error={errors.phone}><input {...props("phone")} autoComplete="tel" inputMode="tel" placeholder="010-0000-0000" /></Field>
          </div>
          <div>
            <label className="check"><input type="checkbox" name="privacy" checked={form.privacy} aria-invalid={Boolean(errors.privacy)} aria-describedby={errors.privacy ? "privacy-err" : undefined} onChange={(e) => set("privacy", e.target.checked)} /><span>매입 상담에 필요한 개인정보 수집에 동의합니다. <a className="link" href={`${LIVE_SITE}/policy`} target="_blank" rel="noreferrer">처리방침 보기</a></span></label>
            {errors.privacy && <p className="err" id="privacy-err" style={{ marginLeft: 34 }}>{errors.privacy}</p>}
          </div>
        </section>
        <div>
          <button className="btn">문의 남기기</button>
          {failed && <p className="err" role="alert" style={{ marginTop: 12 }}>문의를 저장하지 못했습니다. 브라우저의 저장 공간 설정을 확인하고 다시 시도해 주세요.</p>}
          <p className="note">바로 상담하려면 전화 <a className="link" href={`tel:${company.phone}`}>{company.phone}</a> 또는 카카오톡 ‘{company.kakao}’를 이용해 주세요.</p>
        </div>
      </form>
    </>
  );
}
