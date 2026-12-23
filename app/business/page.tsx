import type { Metadata } from "next";
import { company, LIVE_SITE } from "../../lib/site.ts";

export const metadata: Metadata = { title: "기업 매입" };
export default function Business() {
  return (
    <div className="narrow page">
      <div className="page-head"><h1>회사 기기를 한 번에 정리하세요</h1><p className="muted">기기 목록을 주시면 담당자가 수량과 상태에 맞춰 견적을 드립니다.</p></div>
      <div className="prose">
        <section><h2>진행 순서</h2><ul><li>모델, 수량, 대략의 상태를 알려 주세요. 엑셀 목록이면 더 빠릅니다.</li><li>담당자가 견적과 수거 방법을 안내합니다.</li><li>검수 결과를 기기별로 확인하고 금액을 확정합니다.</li><li>세금계산서를 주고받은 뒤 입금합니다.</li></ul></section>
        <section><h2>문의</h2><p>전화 <a className="link" href={`tel:${company.phone}`}>{company.phone}</a></p><p className="muted">{company.hours}</p></section>
        <section><h2>이미 기업 회원이신가요?</h2><p>기존 기업 페이지에서 매각 내역과 세금계산서를 확인하실 수 있습니다.</p><p style={{ marginTop: 18 }}><a className="btn line" href={`${LIVE_SITE}/businessLogin`}>기업 회원 로그인</a></p></section>
      </div>
    </div>
  );
}
