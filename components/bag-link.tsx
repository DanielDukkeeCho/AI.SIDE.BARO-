"use client";
import Link from "next/link";
import { useBag } from "./bag-store.ts";

export function BagLink() {
  const count = useBag()?.length ?? 0;
  return <Link href="/cart" className="bag">판매함{count > 0 && <b className="num">{count}<span className="sr">대</span></b>}</Link>;
}
