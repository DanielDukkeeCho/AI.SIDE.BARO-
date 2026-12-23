import Link from "next/link";
import { DeviceIcon } from "../components/device-icon.tsx";
import { SearchBox } from "../components/search-box.tsx";
import { Slip } from "../components/slip.tsx";
import { getProduct, listFamilies, search } from "../lib/catalog.ts";
import { calculate, won } from "../lib/quote.ts";
import { company, faqs } from "../lib/site.ts";

function example() {
  const found = getProduct(search("MPHH3KH/A")[0]?.product.id ?? -1);
  if (!found) return null;
  const worst: Record<string, string> = { scratch: "약간", battery: "50~100", box: "없음" };
  const answers = Object.fromEntries(found.questions.map((q) => [q.id, [(q.options.find((o) => o.label === worst[q.id]) ?? q.options[0]!).id]]));
  return { name: found.product.name, ...calculate(found.product.price, found.questions, answers) };
}

export default function Home() {
  const slip = example();
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>얼마에 팔리는지<br />팔기 전에 다 보세요</h1>
            <p className="lead">쓰던 기기를 찾아 상태를 고르면 매입가와 차감 근거가 바로 나옵니다. 여러 대도 한 번에 신청하세요.</p>
            <SearchBox />
            <div className="keywords" aria-label="많이 찾는 제품">
              {["맥북 프로", "맥북 에어", "아이폰 15 Pro", "아이패드 프로"].map((k) => <Link key={k} className="pill" href={`/find?q=${encodeURIComponent(k)}`}>{k}</Link>)}
            </div>
          </div>
          {slip && <Slip title="매입 견적서" aside="예시" {...slip} note="최종 금액은 기기를 검수한 뒤 확정합니다." />}
        </div>
      </section>

      <section className="section white">
        <div className="wrap">
          <h2>어떤 기기를 파시나요?</h2>
          <ul className="families">
            {listFamilies().map((f) => (
              <li key={f.slug}>
                <Link className="family" href={`/find?family=${f.slug}`}>
                  <DeviceIcon kind={f.kind} />
                  <span><strong>{f.label}</strong><span className="num">최고 {won(f.topPrice)}</span></span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="note">목록에 없는 기기는 <Link className="link" href="/request">모델명으로 문의</Link>해 주세요.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>신청부터 입금까지</h2>
          <ol className="steps">
            <li><span className="n">1</span><h3>상태를 고르고 신청</h3><p className="muted">기기마다 질문에 답하면 금액이 정해집니다. 파는 기기를 판매함에 모아 함께 신청하세요.</p></li>
            <li><span className="n">2</span><h3>기기 보내기</h3><p className="muted">맥북은 바로박스, 다른 기기는 착불 택배로 보내 주세요. 서초 사무실에 오셔도 됩니다.</p></li>
            <li><span className="n">3</span><h3>검수하고 입금</h3><p className="muted">도착 후 3시간 안에 금액을 알려 드리고, 동의하시면 다음 영업일 오후 6시까지 입금합니다.</p></li>
          </ol>
        </div>
      </section>

      <section className="section white">
        <div className="wrap split">
          <div>
            <h2>지금까지 매입한 기기</h2>
            <dl className="facts" style={{ marginTop: 24 }}>
              <div><dt>누적 매입</dt><dd className="num">2,800대</dd></div>
              <div><dt>누적 매입 금액</dt><dd className="num">17억 7,850만 원</dd></div>
            </dl>
            <p className="note">2026년 12월 23일 기준</p>
          </div>
          <div>
            <h2>먼저 확인하세요</h2>
            <div style={{ marginTop: 12 }}>
              {[faqs[0]!, faqs[7]!, faqs[9]!].map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
            </div>
            <p style={{ marginTop: 20 }}><Link className="link" href="/faq">질문 모두 보기</Link></p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div>
            <h2>회사 기기를 정리하시나요?</h2>
            <p className="muted" style={{ margin: "10px 0 20px" }}>수량이 많은 기기는 담당자가 따로 견적을 드리고 세금계산서까지 처리합니다.</p>
            <Link className="btn line" href="/business">기업 매입 안내</Link>
          </div>
          <div>
            <h2>직접 물어보고 싶다면</h2>
            <p className="muted" style={{ marginTop: 10 }}>전화 <a className="link" href={`tel:${company.phone}`}>{company.phone}</a><br />카카오톡 {company.kakao}<br />{company.hours}</p>
          </div>
        </div>
      </section>
    </>
  );
}
