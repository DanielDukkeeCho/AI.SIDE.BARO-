import type { Metadata } from "next";
import { faqs } from "../../lib/site.ts";

export const metadata: Metadata = { title: "자주 묻는 질문" };
export default function Faq() {
  return (
    <div className="narrow page">
      <div className="page-head"><h1>자주 묻는 질문</h1></div>
      <div className="prose">
        {[...new Set(faqs.map((f) => f.topic))].map((topic) => (
          <section key={topic}><h2>{topic}</h2>{faqs.filter((f) => f.topic === topic).map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</section>
        ))}
      </div>
    </div>
  );
}
