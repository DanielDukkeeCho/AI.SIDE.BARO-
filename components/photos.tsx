"use client";
import { useEffect, useRef, useState } from "react";

type Photo = { id: string; url: string; name: string };

/** 고른 사진을 화면에서만 미리 보여 준다. 시험판에서는 저장하거나 보내지 않는다. */
export function Photos({ label, max }: { label: string; max: number }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [message, setMessage] = useState("");
  const urls = useRef(new Set<string>());
  useEffect(() => { const all = urls.current; return () => all.forEach((u) => URL.revokeObjectURL(u)); }, []);

  const add = (files: FileList | null) => {
    const picked = [...(files ?? [])];
    const images = picked.filter((f) => f.type.startsWith("image/") && f.size <= 20 * 1024 * 1024);
    const room = images.slice(0, max - photos.length);
    setMessage(images.length < picked.length ? "20MB 이하의 사진만 넣을 수 있습니다." : room.length < images.length ? `사진은 ${max}장까지 넣을 수 있습니다.` : "");
    setPhotos((p) => [...p, ...room.map((f) => {
      const url = URL.createObjectURL(f);
      urls.current.add(url);
      return { id: url, url, name: f.name };
    })]);
  };

  return (
    <div>
      <div className="photos">
        {photos.map((p) => (
          <div key={p.id} className="photo">
            <img src={p.url} alt={p.name} />
            <button type="button" aria-label={`${p.name} 빼기`} onClick={() => { URL.revokeObjectURL(p.url); urls.current.delete(p.url); setPhotos((all) => all.filter((x) => x.id !== p.id)); }}>×</button>
          </div>
        ))}
        {photos.length < max && (
          <label className="photo add">사진 추가<input className="sr" type="file" accept="image/*" multiple={max > 1} aria-label={label} onChange={(e) => { add(e.target.files); e.target.value = ""; }} /></label>
        )}
      </div>
      <p className="note" role="status">{message || `${photos.length}/${max}장. 시험판에서는 사진이 전송되지 않습니다.`}</p>
    </div>
  );
}
