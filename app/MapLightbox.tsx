"use client";

import { useEffect, useRef, useState } from "react";

type Point = { x: number; y: number };

export default function MapLightbox({
  src,
  alt,
  title,
  onClose,
}: {
  src: string;
  alt: string;
  title: string;
  onClose: () => void;
}) {
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const pointers = useRef(new Map<number, Point>());
  const lastDrag = useRef<Point | null>(null);
  const lastPinch = useRef<{ distance: number; center: Point; scale: number } | null>(null);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const reset = () => setView({ scale: 1, x: 0, y: 0 });
  const zoom = (amount: number) =>
    setView((current) => {
      const scale = Math.min(6, Math.max(1, current.scale + amount));
      return scale === 1 ? { scale, x: 0, y: 0 } : { ...current, scale };
    });

  const pointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 1) {
      lastDrag.current = { x: event.clientX, y: event.clientY };
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      lastPinch.current = {
        distance: Math.hypot(a.x - b.x, a.y - b.y),
        center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        scale: view.scale,
      };
      lastDrag.current = null;
    }
  };

  const pointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 1 && lastDrag.current) {
      const previous = lastDrag.current;
      const dx = event.clientX - previous.x;
      const dy = event.clientY - previous.y;
      lastDrag.current = { x: event.clientX, y: event.clientY };
      if (view.scale > 1) setView((current) => ({ ...current, x: current.x + dx, y: current.y + dy }));
    }
    if (pointers.current.size === 2 && lastPinch.current) {
      const [a, b] = [...pointers.current.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const scale = Math.min(6, Math.max(1, lastPinch.current.scale * (distance / lastPinch.current.distance)));
      const dx = center.x - lastPinch.current.center.x;
      const dy = center.y - lastPinch.current.center.y;
      setView((current) => (scale === 1 ? { scale, x: 0, y: 0 } : { scale, x: current.x + dx, y: current.y + dy }));
    }
  };

  const pointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    lastPinch.current = null;
    const remaining = [...pointers.current.values()][0];
    lastDrag.current = remaining || null;
  };

  return (
    <div className="map-lightbox" role="dialog" aria-modal="true" aria-label={`${title} 放大檢視`}>
      <div className="map-lightbox-head">
        <div><span>PINCH TO ZOOM</span><b>{title}</b></div>
        <button onClick={onClose} aria-label="關閉放大地圖">×</button>
      </div>
      <div
        className="map-lightbox-stage"
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerEnd}
        onPointerCancel={pointerEnd}
        onWheel={(event) => {
          event.preventDefault();
          zoom(event.deltaY < 0 ? 0.35 : -0.35);
        }}
      >
        {/* Keep the original asset byte-for-byte; the route artwork must not be optimized or recompressed. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          style={{ transform: `translate3d(${view.x}px,${view.y}px,0) scale(${view.scale})` }}
        />
      </div>
      <div className="map-lightbox-tools" aria-label="地圖縮放控制">
        <button onClick={() => zoom(-0.5)} aria-label="縮小">−</button>
        <button onClick={reset}>重設</button>
        <button onClick={() => zoom(0.5)} aria-label="放大">＋</button>
        <small>{Math.round(view.scale * 100)}%</small>
      </div>
    </div>
  );
}
