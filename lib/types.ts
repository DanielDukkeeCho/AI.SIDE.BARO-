export type DeviceKind = "laptop" | "desktop" | "phone" | "tablet" | "watch" | "nas";

export type Option = { id: string; label: string; delta: number; consult?: boolean };
export type Question = { id: string; title: string; multi?: boolean; options: Option[] };

export type Family = { slug: string; label: string; kind: DeviceKind; brand: string; alias: string };

export type Product = {
  id: number;
  categoryId: number;
  family: string;
  group: string;
  spec: string;
  name: string;
  code: string | null;
  year: number;
  /** 원 단위 최고 매입가. 0이면 가격이 정해지지 않은 제품이다. */
  price: number;
  /** 지난달 매입가. 이번 달과 다를 때만 있다. */
  lastPrice?: number;
  /** 기존 서비스에서 '매입중지'로 표시된 제품 */
  halted: boolean;
  questions: string;
};

export type Catalog = {
  capturedAt: string;
  families: Family[];
  questionSets: Record<string, Question[]>;
  products: Product[];
};

/** 질문 id별로 고른 선택지 id. 여러 개를 고를 수 있는 질문도 같은 형태로 담는다. */
export type Answers = Record<string, string[]>;
