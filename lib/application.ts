import type { DeviceKind } from "./types.ts";
import type { QuoteLine } from "./quote.ts";

export type CartItem = {
  key: string;
  productId: number;
  name: string;
  detail: string;
  family: string;
  kind: DeviceKind;
  base: number;
  lines: QuoteLine[];
  total: number;
  consult: boolean;
  answers: Record<string, string[]>;
};

export type DeliveryId = "box" | "parcel" | "quick" | "visit";
export type Delivery = { id: DeliveryId; label: string; description: string };

const DELIVERY: Record<DeliveryId, Delivery> = {
  box: { id: "box", label: "바로박스", description: "포장 상자를 보내 드립니다. 맥북을 넣어 다시 보내 주세요." },
  parcel: { id: "parcel", label: "택배 착불", description: "직접 포장해 착불로 보내 주세요. 택배비는 바로가 냅니다." },
  quick: { id: "quick", label: "서울 퀵 착불", description: "서울 안에서 아이맥을 보낼 때 이용할 수 있습니다." },
  visit: { id: "visit", label: "방문", description: "서초 사무실로 가져오시면 됩니다. 평일 11시부터 18시까지입니다." },
};

/** 함께 보내는 기기 전부가 이용할 수 있는 방법만 보여 준다. */
export function deliveryOptions(items: Pick<CartItem, "family">[]): Delivery[] {
  const families = items.map((i) => i.family);
  const ids: DeliveryId[] = [];
  if (families.length > 0 && families.every((f) => f.startsWith("macbook-"))) ids.push("box");
  ids.push("parcel");
  if (families.includes("imac")) ids.push("quick");
  ids.push("visit");
  return ids.map((id) => DELIVERY[id]);
}

export const deliveryLabel = (id: DeliveryId) => DELIVERY[id].label;

export type ApplicationForm = {
  name: string;
  phone: string;
  delivery: DeliveryId | "";
  address: string;
  bank: string;
  account: string;
  holder: string;
  memo: string;
  owner: boolean;
  unlocked: boolean;
  privacy: boolean;
};

export const emptyForm: ApplicationForm = {
  name: "", phone: "", delivery: "", address: "", bank: "", account: "", holder: "", memo: "",
  owner: false, unlocked: false, privacy: false,
};

export type FormErrors = Partial<Record<keyof ApplicationForm, string>>;

export const digits = (s: string) => s.replace(/\D/g, "");

export function formatPhone(s: string): string {
  const d = digits(s).slice(0, 11);
  if (d.length < 4) return d;
  if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, -4)}-${d.slice(-4)}`;
}

export function validate(form: ApplicationForm, items: Pick<CartItem, "family">[]): FormErrors {
  const e: FormErrors = {};
  if (form.name.trim().length < 2) e.name = "이름을 두 글자 이상 적어 주세요.";
  if (!/^01\d{8,9}$/.test(digits(form.phone))) e.phone = "휴대전화 번호를 다시 확인해 주세요.";
  if (!deliveryOptions(items).some((d) => d.id === form.delivery)) e.delivery = "보내는 방법을 골라 주세요.";
  if (form.delivery === "box" && form.address.trim().length < 5) e.address = "바로박스를 받을 주소를 적어 주세요.";
  // 계좌는 검수 뒤에 적어도 된다. 하나라도 적었다면 모두 맞아야 한다.
  if (form.bank || form.account || form.holder) {
    if (!form.bank) e.bank = "은행을 골라 주세요.";
    if (digits(form.account).length < 8) e.account = "계좌번호를 다시 확인해 주세요.";
    if (form.holder.trim() !== form.name.trim()) e.holder = "신청자와 예금주 이름이 같아야 합니다.";
  }
  if (!form.owner) e.owner = "본인 소유 기기인지 확인해 주세요.";
  if (!form.unlocked) e.unlocked = "잠금 해제를 확인해 주세요.";
  if (!form.privacy) e.privacy = "개인정보 수집에 동의해 주세요.";
  return e;
}

export const STATUSES = ["접수", "입고 대기", "검수", "금액 확정", "입금 완료"] as const;
export type Status = (typeof STATUSES)[number] | "취소";

export type Order = {
  number: string;
  createdAt: string;
  status: Status;
  name: string;
  phone: string;
  delivery: DeliveryId;
  items: CartItem[];
  total: number;
  consult: boolean;
};

export function orderNumber(now: Date, random: number): string {
  const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(now).replaceAll("-", "").slice(2);
  return `B${date}-${String(Math.floor(random * 10000)).padStart(4, "0")}`;
}

export function findOrder(orders: Order[], number: string, phone: string): Order | undefined {
  return orders.find((o) => o.number === number.trim().toUpperCase() && digits(o.phone) === digits(phone));
}
