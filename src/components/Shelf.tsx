"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Fila deslizable: se arrastra con el dedo y tiene flechas para mouse y teclado. */
export function Shelf({ label, heading, children }: { label: string; heading?: ReactNode; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const measure = useCallback(() => {
    const el = track.current;
    if (el) setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);
  useEffect(() => {
    measure();
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, [measure]);
  const move = (direction: number) => {
    const el = track.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <div className="shelf-block">
      <div className="shelf-head container">
        <div>{heading}</div>
        {!(edge.start && edge.end) && <div className="shelf-arrows">
          <button type="button" aria-label={`Anterior: ${label}`} disabled={edge.start} onClick={() => move(-1)}><ChevronLeft size={20} /></button>
          <button type="button" aria-label={`Siguiente: ${label}`} disabled={edge.end} onClick={() => move(1)}><ChevronRight size={20} /></button>
        </div>}
      </div>
      <div className="shelf-track" ref={track} onScroll={measure} role="region" aria-label={label} tabIndex={0}>{children}</div>
    </div>
  );
}
