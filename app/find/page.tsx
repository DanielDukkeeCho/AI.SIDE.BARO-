import type { Metadata } from "next";
import Link from "next/link";
import { DeviceIcon } from "../../components/device-icon.tsx";
import { SearchBox } from "../../components/search-box.tsx";
import { getFamily, isSellable, listFamilies, listGroups, listProducts, search } from "../../lib/catalog.ts";
import { won } from "../../lib/quote.ts";
import type { Product } from "../../lib/types.ts";

export const metadata: Metadata = { title: "가격 조회" };

type Params = { q?: string | string[]; family?: string | string[]; group?: string | string[] };
const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";

export default async function Find({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const q = one(params.q);
  const family = q ? undefined : getFamily(one(params.family));
  const group = one(params.group);
  const products = q ? search(q).map((r) => r.product) : family && group ? listProducts(family.slug, group) : null;

  return (
    <div className="wrap page">
      <div className="page-head">
        {family && (
          <nav className="crumb" aria-label="현재 위치">
            <Link href="/find">전체 기기</Link>
            {group && <><span aria-hidden="true">/</span><Link href={`/find?family=${family.slug}`}>{family.label}</Link></>}
          </nav>
        )}
        <h1>{q ? `‘${q}’ 조회 결과` : family ? (group ? groupTitle(family.label, group) : `${family.label} 모델을 골라 주세요`) : "어떤 기기를 파시나요?"}</h1>
        {products && products.length > 0 && <p className="muted">{products.length === 60 ? "가까운 순서로 60개만 보여 드립니다. 용량이나 연도를 함께 적으면 더 정확합니다." : "금액은 상태가 가장 좋을 때의 매입가입니다."}</p>}
      </div>
      {!family && <div style={{ maxWidth: 640, marginBottom: 32 }}><SearchBox key={q} initial={q} /></div>}
      {products ? <Products items={products} /> : family ? <Groups slug={family.slug} /> : <Families />}
      {products?.length !== 0 && <p className="note">찾는 모델이 없나요? <Link className="link" href="/request">모델명으로 문의하기</Link></p>}
    </div>
  );
}

const groupTitle = (family: string, group: string) => (group.startsWith(family) ? group : `${family} ${group}`);

function Families() {
  return (
    <ul className="families">
      {listFamilies().map((f) => (
        <li key={f.slug}>
          <Link className="family" href={`/find?family=${f.slug}`}><DeviceIcon kind={f.kind} /><span><strong>{f.label}</strong><span className="num">최고 {won(f.topPrice)}</span></span></Link>
        </li>
      ))}
    </ul>
  );
}

function Groups({ slug }: { slug: string }) {
  return (
    <ul className="list">
      {listGroups(slug).map((g) => (
        <li key={g.name}>
          <Link href={`/find?family=${slug}&group=${encodeURIComponent(g.name)}`}>
            <span><strong>{g.name}</strong><span className="sub">{g.count}개 모델</span></span>
            <span className={g.sellable ? "amount" : "amount off"}>{g.sellable ? `최고 ${won(g.topPrice)}` : "매입 중지"}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Products({ items }: { items: Product[] }) {
  if (items.length === 0) {
    return (
      <div className="card empty">
        <h2>맞는 제품을 찾지 못했습니다</h2>
        <p className="muted">모델명을 짧게 적어 보거나, 모델명과 상태를 남겨 주시면 담당자가 금액을 알려 드립니다.</p>
        <Link className="btn" href="/request">모델명으로 문의하기</Link>
      </div>
    );
  }
  return (
    <ul className="list">
      {items.map((p) => (
        <li key={p.id}>
          <Link href={`/quote/${p.id}`}>
            <span><strong>{p.name}</strong><span className="sub">{[p.spec, p.code].filter(Boolean).join(" · ")}</span></span>
            <span className={isSellable(p) ? "amount" : "amount off"}>{isSellable(p) ? won(p.price) : p.halted ? "매입 중지" : "담당자 확인"}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
