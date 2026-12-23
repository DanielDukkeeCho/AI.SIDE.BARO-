import Link from "next/link";

export default function NotFound() {
  return <div className="narrow page"><div className="card empty"><h1>페이지를 찾을 수 없습니다</h1><p className="muted">주소가 바뀌었거나 없는 제품입니다.</p><Link className="btn" href="/find">가격 조회하기</Link></div></div>;
}
