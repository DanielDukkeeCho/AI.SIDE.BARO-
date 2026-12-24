import type { Metadata } from "next";
import { Request } from "../../components/request.tsx";

export const metadata: Metadata = { title: "모델명으로 문의" };
export default async function RequestPage({ searchParams }: { searchParams: Promise<{ model?: string | string[] }> }) {
  const { model } = await searchParams;
  return <div className="narrow page"><Request model={typeof model === "string" ? model.slice(0, 100) : ""} /></div>;
}
