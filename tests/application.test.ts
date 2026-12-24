import assert from "node:assert/strict";
import { test } from "node:test";
import { accessoryOptions, deliveryOptions, emptyForm, emptyRequest, findOrder, formatPhone, needsSystemPhoto, orderNumber, validate, validateRequest, type Order } from "../lib/application.ts";

const ok = { ...emptyForm, name: "홍길동", phone: "010-0000-0000", delivery: "parcel" as const, owner: true, unlocked: true, privacy: true };
const mac = [{ family: "macbook-pro" }];

test("필수 항목이 채워지면 계좌 없이도 신청할 수 있다", () => assert.deepEqual(validate(ok, mac), {}));

test("빈 신청서는 필요한 항목을 모두 알려 준다", () => {
  assert.deepEqual(Object.keys(validate(emptyForm, mac)).sort(), ["delivery", "name", "owner", "phone", "privacy", "unlocked"]);
});

test("바로박스는 맥북만 있을 때 고를 수 있고 주소가 필요하다", () => {
  assert.equal(deliveryOptions(mac)[0]!.id, "box");
  assert.equal(deliveryOptions([...mac, { family: "iphone" }]).some((d) => d.id === "box"), false);
  assert.ok(validate({ ...ok, delivery: "box" }, mac).address);
  assert.ok(validate({ ...ok, delivery: "box", address: "서울시 어딘가 1" }, [{ family: "iphone" }]).delivery);
});

test("계좌는 본인 명의여야 한다", () => {
  const e = validate({ ...ok, bank: "국민은행", account: "1234567890", holder: "김철수" }, mac);
  assert.deepEqual(Object.keys(e), ["holder"]);
});

test("전화번호 형식", () => {
  assert.equal(formatPhone("01012345678"), "010-1234-5678");
  assert.equal(formatPhone("0111234567"), "011-123-4567");
  assert.equal(formatPhone("01012"), "010-12");
});

test("신청번호는 한국 날짜를 쓰고, 조회는 번호와 전화번호가 모두 맞아야 한다", () => {
  assert.equal(orderNumber(new Date("2026-12-23T16:00:00Z"), 0.0042), "B261224-0042");
  const order = { number: "B261224-0042", phone: "010-0000-0000" } as Order;
  assert.equal(findOrder([order], " b261224-0042", "01000000000"), order);
  assert.equal(findOrder([order], "B261224-0042", "01000000001"), undefined);
});

test("액세서리와 시스템 사진은 해당 기기가 있을 때만 묻는다", () => {
  assert.equal(accessoryOptions([{ family: "iphone" }]).length, 0);
  assert.ok(accessoryOptions([{ family: "ipad-pro" }]).includes("애플 펜슬 2세대"));
  assert.equal(accessoryOptions([{ family: "ipad-air" }, ...mac]).length, 6);
  assert.equal(needsSystemPhoto([{ family: "gram" }]), false);
  assert.equal(needsSystemPhoto([{ family: "mac-mini" }]), true);
});

test("간편 신청은 모델, 상태, 연락처, 동의가 필요하다", () => {
  assert.deepEqual(Object.keys(validateRequest(emptyRequest)).sort(), ["description", "model", "name", "phone", "privacy"]);
  assert.deepEqual(validateRequest({ ...emptyRequest, model: "갤럭시 Z 플립", description: "256GB 정상", name: "홍길동", phone: "010-0000-0000", privacy: true }), {});
});
