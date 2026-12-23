import type { Metadata } from "next";
import Link from "next/link";
import { company } from "../../lib/site.ts";

export const metadata: Metadata = { title: "판매 방법" };
export default function Guide() {
  return (
    <div className="narrow page">
      <div className="page-head"><h1>판매 방법</h1></div>
      <div className="prose">
        <section><h2>1. 견적을 받습니다</h2><p>모델을 찾아 상태를 고르면 매입가가 나옵니다. 어떤 상태 때문에 얼마가 빠졌는지 견적서에서 확인할 수 있습니다. 여러 대는 판매함에 모아 한 번에 신청하세요.</p></section>
        <section>
          <h2>2. 기기를 준비합니다</h2>
          <ul><li>필요한 자료를 백업합니다.</li><li>‘나의 찾기’와 화면 잠금을 끄고 계정에서 로그아웃합니다. 잠긴 기기는 매입할 수 없습니다.</li><li>기기를 초기화하고 보호필름을 뗍니다.</li><li>충전 케이블과 제품 박스가 있으면 함께 넣습니다.</li></ul>
        </section>
        <section>
          <h2>3. 기기를 보냅니다</h2>
          <ul><li>맥북: 포장 상자인 바로박스를 보내 드립니다.</li><li>아이폰, 아이패드, 워치 등: 직접 포장해 착불 택배로 보내 주세요.</li><li>아이맥: 제품 박스에 넣어 택배로 보내거나, 서울에서는 퀵 착불을 이용하세요.</li><li>방문: {company.address}</li></ul>
        </section>
        <section><h2>4. 검수 결과를 확인합니다</h2><p>도착 후 3시간 안에 검수하고 금액을 알려 드립니다. 고른 상태와 다르면 바뀐 항목과 금액을 설명해 드립니다. 입금 전에는 언제든 취소할 수 있습니다.</p></section>
        <section><h2>5. 입금받습니다</h2><p>금액에 동의하시면 다음 영업일 오후 6시까지 신청자 명의 계좌로 입금합니다.</p></section>
        <div><Link className="btn" href="/find">가격 조회하기</Link></div>
      </div>
    </div>
  );
}
