"use client";

import { type CSSProperties, type ReactNode, useRef } from "react";

export function DraggableSticker({ className, children }: { className: string; children: ReactNode }) {
  const sticker = useRef<HTMLDivElement>(null);
  const position = useRef({ x: 0, y: 0, startX: 0, startY: 0, originX: 0, originY: 0, dragging: false });
  const setPosition = () => {
    sticker.current?.style.setProperty("--drag-x", `${position.current.x}px`);
    sticker.current?.style.setProperty("--drag-y", `${position.current.y}px`);
  };
  const stopDragging = (element: HTMLDivElement) => { position.current.dragging = false; element.classList.remove("is-dragging"); };
  return <div ref={sticker} className={`sticker is-draggable ${className}`} data-cursor="GESER" role="group" aria-label="Stiker dekoratif yang bisa digeser" onPointerDown={(event) => { const state = position.current; state.dragging = true; state.startX = event.clientX; state.startY = event.clientY; state.originX = state.x; state.originY = state.y; event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.classList.add("is-dragging"); }} onPointerMove={(event) => { const state = position.current; if (!state.dragging) return; state.x = state.originX + event.clientX - state.startX; state.y = state.originY + event.clientY - state.startY; setPosition(); }} onPointerUp={(event) => stopDragging(event.currentTarget)} onPointerCancel={(event) => stopDragging(event.currentTarget)} style={{ "--drag-x": "0px", "--drag-y": "0px" } as CSSProperties}>{children}</div>;
}
