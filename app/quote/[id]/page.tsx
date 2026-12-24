import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuoteBuilder } from "../../../components/quote-builder.tsx";
import { priceTrend } from "../../../lib/quote.ts";
import { capturedAt, getProduct, isSellable } from "../../../lib/catalog.ts";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ edit?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getProduct(Number((await params).id))?.product.name ?? "제품을 찾을 수 없음" };
}

export default async function QuotePage({ params, searchParams }: Props) {
  const found = getProduct(Number((await params).id));
  if (!found) notFound();
  const { product, family, questions } = found;
  const { edit } = await searchParams;
  const trend = isSellable(product) ? priceTrend(product.price, product.lastPrice) : null;
  const detail = [product.spec, product.code, `${product.year}년`].filter(Boolean).join(" · ");

  return (
    <div className="wrap page has-dock">
      <div className="page-head">
        <nav className="crumb" aria-label="현재 위치">
          <Link href={`/find?family=${family.slug}`}>{family.label}</Link><span aria-hidden="true">/</span>
          <Link href={`/find?family=${family.slug}&group=${encodeURIComponent(product.group)}`}>{product.group}</Link>
        </nav>
        <h1>{product.name}</h1>
        <p className="muted">{detail}</p>
        {trend && <p className="trend">{trend}</p>}
      </div>
      {isSellable(product) ? (
        <QuoteBuilder
          product={{ id: product.id, name: product.name, detail, price: product.price, family: family.slug, kind: family.kind }}
          questions={questions} capturedAt={capturedAt} editKey={typeof edit === "string" ? edit : undefined}
        />
      ) : (
        <div className="card empty">
          <h2>{product.halted ? "지금은 매입하지 않는 모델입니다" : "금액이 정해지지 않은 모델입니다"}</h2>
          <p className="muted">상태를 알려 주시면 매입할 수 있는지 담당자가 확인해 드립니다.</p>
          <Link className="btn" href={`/request?model=${encodeURIComponent(product.name)}`}>담당자에게 문의하기</Link>
        </div>
      )}
    </div>
  );
}
