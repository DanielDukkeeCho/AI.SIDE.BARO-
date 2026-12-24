import { findOrder, orderNumber, type ApplicationForm, type CartItem, type Order, type RequestForm } from "./application.ts";

/**
 * 판매 신청이 나가는 유일한 통로.
 * 시험판 구현은 신청을 브라우저 안에만 남기고 어디로도 보내지 않는다.
 * 기존 매입 API에 연결할 때 이 인터페이스의 구현을 하나 더 만들어 교체한다.
 */
export interface SellGateway {
  submit(form: ApplicationForm, items: CartItem[]): Promise<Order>;
  request(form: RequestForm): Promise<Order>;
  find(number: string, phone: string): Promise<Order | undefined>;
}

const KEY = "baro.preview.orders";

export const SAMPLE = { number: "B261221-0001", phone: "010-0000-0000" };

const sampleOrder: Order = {
  number: SAMPLE.number, createdAt: "2026-12-21T02:10:00.000Z", status: "검수", name: "홍길동", phone: SAMPLE.phone, delivery: "parcel",
  items: [{
    key: "sample", productId: 0, name: "맥북 프로 14인치 (예시)", detail: "M2 PRO, 16GB, 512GB", family: "macbook-pro", kind: "laptop", base: 1050000,
    lines: [{ questionId: "scratch", label: "생활 기스 약간", amount: -20000, consult: false }], total: 1030000, consult: false, answers: {},
  }],
  total: 1030000, consult: false,
};

function read(): Order[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? (value as Order[]) : [];
  } catch {
    return [];
  }
}

function store(draft: Omit<Order, "number" | "createdAt" | "status" | "total" | "consult">): Order {
  const orders = read();
  const now = new Date();
  let number = orderNumber(now, Math.random());
  while (orders.some((o) => o.number === number)) number = orderNumber(now, Math.random());
  const order: Order = {
    ...draft, number, createdAt: now.toISOString(), status: "접수",
    total: draft.items.reduce((s, i) => s + i.total, 0), consult: draft.items.some((i) => i.consult),
  };
  localStorage.setItem(KEY, JSON.stringify([order, ...orders].slice(0, 20)));
  return order;
}

// 계좌번호, 주소, 사진은 시험판에서 쓰지 않으므로 저장하지 않는다.
export const previewGateway: SellGateway = {
  async submit(form, items) {
    return store({ name: form.name.trim(), phone: form.phone, delivery: form.delivery || null, accessories: form.accessories, items });
  },
  async request(form) {
    return store({
      name: form.name.trim(), phone: form.phone, delivery: null,
      items: [{ key: "request", productId: 0, name: form.model.trim(), detail: form.description.trim(), family: "other", kind: "laptop", base: 0, lines: [], total: 0, consult: true, answers: {} }],
    });
  },
  async find(number, phone) {
    return findOrder([sampleOrder, ...read()], number, phone);
  },
};

export const gateway: SellGateway = previewGateway;
