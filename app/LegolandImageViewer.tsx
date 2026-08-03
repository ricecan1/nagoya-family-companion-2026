"use client";

import { useEffect, useRef, useState } from "react";
import { TransformComponent, TransformWrapper, type ReactZoomPanPinchContentRef } from "react-zoom-pan-pinch";

export default function LegolandImageViewer({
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
  const viewer = useRef<ReactZoomPanPinchContentRef>(null);
  const closeRef = useRef(onClose);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const scrollY = window.scrollY;
    const previous = {
      bodyOverflow: document.body.style.overflow,
      bodyPosition: document.body.style.position,
      bodyTop: document.body.style.top,
      bodyWidth: document.body.style.width,
      htmlOverflow: document.documentElement.style.overflow,
      htmlScrollBehavior: document.documentElement.style.scrollBehavior,
    };

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.documentElement.style.overflow = previous.htmlOverflow;
      document.body.style.overflow = previous.bodyOverflow;
      document.body.style.position = previous.bodyPosition;
      document.body.style.top = previous.bodyTop;
      document.body.style.width = previous.bodyWidth;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, scrollY);
      document.documentElement.style.scrollBehavior = previous.htmlScrollBehavior;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div className="legoland-viewer" role="dialog" aria-modal="true" aria-label={`${title} 全螢幕檢視`}>
      <header className="legoland-viewer-head">
        <div><span>雙指縮放・單指拖曳</span><b>{title}</b></div>
        <button type="button" onClick={onClose} aria-label="關閉圖片檢視器">×</button>
      </header>

      <TransformWrapper
        ref={viewer}
        initialScale={1}
        minScale={1}
        maxScale={6}
        centerOnInit
        centerZoomedOut
        limitToBounds
        disablePadding
        smooth
        panning={{ velocityDisabled: true }}
        pinch={{ step: 5 }}
        wheel={{ step: 0.18, smoothStep: 0.004 }}
        doubleClick={{ mode: "toggle", step: 0.8, animationTime: 180 }}
        alignmentAnimation={{ animationTime: 120 }}
        velocityAnimation={{ disabled: true }}
        onTransformed={(_, next) => setScale(next.scale)}
      >
        {({ zoomIn, zoomOut, resetTransform, centerView }) => (
          <>
            <TransformComponent wrapperClass="legoland-viewer-stage" contentClass="legoland-viewer-content">
              {/* The browser requests the original public asset directly; no image optimizer or derived thumbnail is used. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt}
                draggable={false}
                onLoad={() => {
                  resetTransform(0);
                  window.requestAnimationFrame(() => centerView(1, 0));
                }}
              />
            </TransformComponent>
            <nav className="legoland-viewer-tools" aria-label="圖片縮放控制">
              <button type="button" onClick={() => zoomOut(0.5, 150)} aria-label="縮小圖片">−</button>
              <button type="button" onClick={() => { resetTransform(0); window.requestAnimationFrame(() => centerView(1, 0)); }}>重設</button>
              <button type="button" onClick={() => zoomIn(0.5, 150)} aria-label="放大圖片">＋</button>
              <small aria-live="polite">{Math.round(scale * 100)}%</small>
            </nav>
          </>
        )}
      </TransformWrapper>
    </div>
  );
}
