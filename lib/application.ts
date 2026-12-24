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

export const deliveryLabel = (id: DeliveryId | null) => (id ? DELIVERY[id].label : "연락 후 결정");

const MAC_ACCESSORIES = ["매직 마우스 1", "매직 마우스 2", "매직 키보드 2"];
const IPAD_ACCESSORIES = ["애플 펜슬 1세대", "애플 펜슬 2세대", "스마트 키보드"];

/** 담은 기기와 함께 팔 수 있는 액세서리. 금액은 담당자가 따로 안내한다. */
export function accessoryOptions(items: Pick<CartItem, "family">[]): string[] {
  const has = (re: RegExp) => items.some((i) => re.test(i.family));
  return [...(has(/^(macbook|imac|mac-)/) ? MAC_ACCESSORIES : []), ...(has(/^ipad/) ? IPAD_ACCESSORIES : [])];
}

export const needsSystemPhoto = (items: Pick<CartItem, "family">[]) => items.some((i) => /^(macbook|imac|mac-)/.test(i.family));

export type ApplicationForm = {
  name: string;
  phone: string;
  delivery: DeliveryId | "";
  address: string;
  bank: string;
  account: string;
  holder: string;
  accessories: string[];
  memo: string;
  owner: boolean;
  unlocked: boolean;
  privacy: boolean;
};

export const emptyForm: ApplicationForm = {
  name: "", phone: "", delivery: "", address: "", bank: "", account: "", holder: "", accessories: [], memo: "",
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
  delivery: DeliveryId | null;
  accessories?: string[];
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

// 조회되지 않는 기기의 간편 신청 ----------------------------------------

export type RequestForm = { model: string; description: string; wish: string; name: string; phone: string; privacy: boolean };
export const emptyRequest: RequestForm = { model: "", description: "", wish: "", name: "", phone: "", privacy: false };
export const MAX_PHOTOS = 10;

export function validateRequest(form: RequestForm): Partial<Record<keyof RequestForm, string>> {
  const e: Partial<Record<keyof RequestForm, string>> = {};
  if (form.model.trim().length < 2) e.model = "모델명을 적어 주세요.";
  if (form.description.trim().length < 5) e.description = "용량, 상태처럼 아는 내용을 적어 주세요.";
  if (form.name.trim().length < 2) e.name = "이름을 두 글자 이상 적어 주세요.";
  if (!/^01\d{8,9}$/.test(digits(form.phone))) e.phone = "휴대전화 번호를 다시 확인해 주세요.";
  if (!form.privacy) e.privacy = "개인정보 수집에 동의해 주세요.";
  return e;
}
