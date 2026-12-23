import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { BagLink } from "../components/bag-link.tsx";
import { company, LIVE_SITE } from "../lib/site.ts";

export const metadata: Metadata = {
  title: { default: "바로 | 중고 기기 매입", template: "%s | 바로" },
  description: "맥북, 아이폰, 아이패드의 매입가와 금액 근거를 확인하고 여러 대를 한 번에 판매 신청하세요.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#fafafa" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" data-scroll-behavior="smooth">
      <body>
        <div className="preview">
          <p className="wrap">시험판입니다. 신청해도 접수되지 않습니다. 실제 판매는 <a href={LIVE_SITE}>sell.mybaro.com</a>에서 신청해 주세요.</p>
        </div>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="logo"><img src="/logo.svg" alt="바로 첫 화면" width={79} height={20} /></Link>
            <nav aria-label="주 메뉴">
              <Link href="/find">가격 조회</Link>
              <Link href="/guide">판매 방법</Link>
              <Link href="/track">진행 조회</Link>
              <Link href="/faq">자주 묻는 질문</Link>
              <Link href="/business">기업 매입</Link>
            </nav>
            <BagLink />
          </div>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <div className="wrap">
            <nav aria-label="약관과 문의">
              <a href={`${LIVE_SITE}/terms`}>이용약관</a>
              <a href={`${LIVE_SITE}/policy`}>개인정보처리방침</a>
              <a href={`tel:${company.phone}`}>{company.phone}</a>
              <span>카카오톡 {company.kakao}</span>
            </nav>
            <address>
              {company.name} · 대표 {company.ceo} · 사업자등록번호 {company.registration} · 통신판매업 {company.mailOrder}<br />
              {company.address}<br />{company.hours}
            </address>
          </div>
        </footer>
      </body>
    </html>
  );
}
