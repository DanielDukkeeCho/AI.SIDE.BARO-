import type { Metadata } from "next";
import { Cart } from "../../components/cart.tsx";

export const metadata: Metadata = { title: "판매함" };
export default function CartPage() {
  return <div className="wrap page"><div className="page-head"><h1>판매함</h1></div><Cart /></div>;
}
