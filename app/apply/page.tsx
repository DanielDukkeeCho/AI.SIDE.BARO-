import type { Metadata } from "next";
import { Apply } from "../../components/apply.tsx";

export const metadata: Metadata = { title: "판매 신청" };
export default function ApplyPage() {
  return <div className="wrap page"><Apply /></div>;
}
