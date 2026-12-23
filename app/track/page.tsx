import type { Metadata } from "next";
import { Track } from "../../components/track.tsx";

export const metadata: Metadata = { title: "진행 조회" };
export default async function TrackPage({ searchParams }: { searchParams: Promise<{ number?: string | string[] }> }) {
  const { number } = await searchParams;
  return (
    <div className="narrow page">
      <div className="page-head"><h1>진행 조회</h1><p className="muted">신청번호와 신청할 때 적은 휴대전화 번호를 입력해 주세요.</p></div>
      <Track initial={typeof number === "string" ? number : ""} />
    </div>
  );
}
