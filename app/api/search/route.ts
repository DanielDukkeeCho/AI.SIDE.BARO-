import { isSellable, search } from "../../../lib/catalog.ts";

export function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  const hits = search(q, 7).map(({ product }) => ({ id: product.id, name: product.name, price: product.price, sellable: isSellable(product) }));
  return Response.json(hits, { headers: { "Cache-Control": "public, s-maxage=3600" } });
}
