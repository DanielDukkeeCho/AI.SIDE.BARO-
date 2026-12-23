import type { Metadata } from "next";
import { company } from "../../lib/site.ts";

export const metadata: Metadata = { title: "모델명으로 문의" };
export default async function RequestPage({ searchParams }: { searchParams: Promise<{ model?: string | string[] }> }) {
  const { model } = await searchParams;
  const name = typeof model === "string" ? model.slice(0, 100) : "";
  return (
    <div className="narrow page">
      <div className="page-head"><h1>담당자에게 물어보세요</h1><p className="muted">조회되지 않는 기기도 매입할 수 있는지 확인해 드립니다.</p></div>
      <div className="card prose" style={{ gap: 28 }}>
        {name && <div><h2>문의할 모델</h2><p>{name}</p></div>}
        <div><h2>알려 주시면 빠릅니다</h2><ul><li>모델명 또는 제품 뒷면의 모델 번호</li><li>용량, 색상, 구매한 해</li><li>고장이나 파손이 있으면 사진</li></ul></div>
        <div><h2>연락할 곳</h2><p>전화 <a className="link" href={`tel:${company.phone}`}>{company.phone}</a></p><p>카카오톡에서 ‘{company.kakao}’ 검색</p><p className="muted">{company.hours}</p></div>
      </div>
    </div>
  );
}
