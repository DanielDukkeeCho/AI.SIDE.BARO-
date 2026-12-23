"use client";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { won } from "../lib/quote.ts";

type Hit = { id: number; name: string; price: number; sellable: boolean };

export function SearchBox({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState(initial);
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const q = query.trim();
    if (!open || q.length < 2) { setHits([]); return; }
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: abort.signal });
        if (res.ok) { setHits(await res.json()); setActive(-1); }
      } catch { /* 자동 완성이 실패해도 검색 버튼은 그대로 쓸 수 있다. */ }
    }, 160);
    return () => { clearTimeout(timer); abort.abort(); };
  }, [query, open]);

  const show = open && hits.length > 0;
  const go = (hit: Hit) => { setOpen(false); router.push(`/quote/${hit.id}`); };

  return (
    <div className="search" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <form role="search" action="/find" onSubmit={(e) => {
        e.preventDefault();
        const hit = show ? hits[active] : undefined;
        if (hit) return go(hit);
        setOpen(false);
        if (query.trim()) router.push(`/find?q=${encodeURIComponent(query.trim())}`);
      }}>
        <input
          name="q" value={query} maxLength={80} autoComplete="off" enterKeyHint="search" placeholder="맥북 프로 14 M3"
          aria-label="판매할 제품 검색" role="combobox" aria-expanded={show} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={show && active >= 0 ? `${listId}-${active}` : undefined}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
            if (!show || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
            e.preventDefault();
            setActive((a) => (e.key === "ArrowDown" ? (a + 1) % hits.length : (a <= 0 ? hits.length : a) - 1));
          }}
        />
        <button className="btn">조회</button>
      </form>
      <ul id={listId} role="listbox" aria-label="추천 제품" className={show ? "suggest" : "sr"} hidden={!show}>
        {hits.map((h, i) => (
          <li key={h.id} id={`${listId}-${i}`} role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)} onMouseDown={(e) => { e.preventDefault(); go(h); }}>
            <span>{h.name}</span><span className="num">{h.sellable ? won(h.price) : "매입 중지"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
