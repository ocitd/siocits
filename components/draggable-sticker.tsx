"use client";

import { type ReactNode, useCallback, useEffect, useRef } from "react";

const TOUCH_HOLD_MS = 280;
const TOUCH_MOVE_TOLERANCE = 8;

const clamp = (value: number, min: number, max: number) =>
  min <= max ? Math.min(Math.max(value, min), max) : 0;

type DraggableStickerProps = {
  className: string;
  children: ReactNode;
  ariaLabel?: string;
  resetSignal?: number;
  onMovedChange?: (moved: boolean) => void;
};

export function DraggableSticker({
  className,
  children,
  ariaLabel = "Elemen dekoratif yang bisa digeser",
  resetSignal = 0,
  onMovedChange,
}: DraggableStickerProps) {
  const sticker = useRef<HTMLDivElement>(null);
  const wasMoved = useRef(false);
  const onMovedChangeRef = useRef(onMovedChange);

  useEffect(() => {
    onMovedChangeRef.current = onMovedChange;
  }, [onMovedChange]);

  const position = useRef({
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
    startScrollX: 0,
    startScrollY: 0,
    originX: 0,
    originY: 0,
    minDx: -Infinity,
    maxDx: Infinity,
    minDy: -Infinity,
    maxDy: Infinity,
    pointerId: -1,
    touchId: -1,
    pending: false,
    dragging: false,
    holdTimer: 0,
    resetTimer: 0,
  });

  const setPosition = useCallback(() => {
    const element = sticker.current;
    if (!element) return;
    element.style.setProperty("--drag-x", `${position.current.x}px`);
    element.style.setProperty("--drag-y", `${position.current.y}px`);
  }, []);

  const syncMovedState = useCallback(() => {
    const element = sticker.current;
    const moved = Math.abs(position.current.x) > 0.5 || Math.abs(position.current.y) > 0.5;
    element?.classList.toggle("is-moved", moved);
    if (moved !== wasMoved.current) {
      wasMoved.current = moved;
      onMovedChangeRef.current?.(moved);
    }
  }, []);

  const beginDrag = useCallback((element: HTMLDivElement, clientX: number, clientY: number) => {
    const state = position.current;
    const rect = element.getBoundingClientRect();
    const bounds = (element.closest("main") ?? document.documentElement).getBoundingClientRect();

    if (state.resetTimer) {
      window.clearTimeout(state.resetTimer);
      state.resetTimer = 0;
    }

    state.dragging = true;
    state.startX = clientX;
    state.startY = clientY;
    state.startScrollX = window.scrollX;
    state.startScrollY = window.scrollY;
    state.originX = state.x;
    state.originY = state.y;
    state.minDx = bounds.left - rect.left;
    state.maxDx = bounds.right - rect.right;
    state.minDy = bounds.top - rect.top;
    state.maxDy = bounds.bottom - rect.bottom;

    element.classList.remove("is-resetting");
    element.classList.add("is-dragging");
  }, []);

  const updateDrag = useCallback((clientX: number, clientY: number) => {
    const state = position.current;
    const dx = clamp(
      clientX - state.startX + (window.scrollX - state.startScrollX),
      state.minDx,
      state.maxDx,
    );
    const dy = clamp(
      clientY - state.startY + (window.scrollY - state.startScrollY),
      state.minDy,
      state.maxDy,
    );
    state.x = state.originX + dx;
    state.y = state.originY + dy;
    setPosition();
    syncMovedState();
  }, [setPosition, syncMovedState]);

  const stopDragging = useCallback((element: HTMLDivElement) => {
    position.current.dragging = false;
    position.current.pointerId = -1;
    position.current.touchId = -1;
    element.classList.remove("is-dragging");
  }, []);

  useEffect(() => {
    const element = sticker.current;
    const state = position.current;
    if (!element) return;

    const cancelTouchPending = () => {
      state.pending = false;
      if (state.holdTimer) {
        window.clearTimeout(state.holdTimer);
        state.holdTimer = 0;
      }
      element.classList.remove("is-holding");
    };

    const findTouch = (touches: TouchList, id: number) => {
      for (let i = 0; i < touches.length; i += 1) {
        if (touches[i].identifier === id) return touches[i];
      }
      return null;
    };

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        cancelTouchPending();
        if (state.dragging) stopDragging(element);
        return;
      }
      const touch = event.touches[0];
      cancelTouchPending();
      state.pending = true;
      state.touchId = touch.identifier;
      state.startX = touch.clientX;
      state.startY = touch.clientY;
      element.classList.add("is-holding");
      state.holdTimer = window.setTimeout(() => {
        state.holdTimer = 0;
        if (!state.pending) return;
        state.pending = false;
        element.classList.remove("is-holding");
        beginDrag(element, state.startX, state.startY);
        navigator.vibrate?.(15);
      }, TOUCH_HOLD_MS);
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = findTouch(event.touches, state.touchId);
      if (!touch) return;

      if (state.pending) {
        if (Math.hypot(touch.clientX - state.startX, touch.clientY - state.startY) > TOUCH_MOVE_TOLERANCE) {
          cancelTouchPending();
          state.touchId = -1;
        }
        return;
      }

      if (!state.dragging) return;
      if (event.cancelable) event.preventDefault();
      updateDrag(touch.clientX, touch.clientY);
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (findTouch(event.touches, state.touchId)) return;
      cancelTouchPending();
      if (state.dragging) {
        stopDragging(element);
      } else {
        state.touchId = -1;
      }
    };

    element.addEventListener("touchstart", onTouchStart, { passive: true });
    element.addEventListener("touchmove", onTouchMove, { passive: false });
    element.addEventListener("touchend", onTouchEnd, { passive: true });
    element.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      element.removeEventListener("touchstart", onTouchStart);
      element.removeEventListener("touchmove", onTouchMove);
      element.removeEventListener("touchend", onTouchEnd);
      element.removeEventListener("touchcancel", onTouchEnd);
      if (state.holdTimer) window.clearTimeout(state.holdTimer);
      if (state.resetTimer) window.clearTimeout(state.resetTimer);
    };
  }, [beginDrag, stopDragging, updateDrag]);

  useEffect(() => {
    if (resetSignal === 0) return;
    const element = sticker.current;
    const state = position.current;

    if (state.holdTimer) {
      window.clearTimeout(state.holdTimer);
      state.holdTimer = 0;
    }
    state.pending = false;
    state.dragging = false;
    state.pointerId = -1;
    state.touchId = -1;
    wasMoved.current = false;

    if (!element) return;
    element.classList.remove("is-holding", "is-dragging", "is-moved");

    if (state.x === 0 && state.y === 0) return;

    state.x = 0;
    state.y = 0;
    element.classList.add("is-resetting");
    setPosition();

    if (state.resetTimer) window.clearTimeout(state.resetTimer);
    state.resetTimer = window.setTimeout(() => {
      element.classList.remove("is-resetting");
      state.resetTimer = 0;
    }, 420);
  }, [resetSignal, setPosition]);

  return (
    <div
      ref={sticker}
      className={`is-draggable ${className}`}
      data-cursor="GESER"
      role="group"
      aria-label={ariaLabel}
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        const element = event.currentTarget;
        position.current.pointerId = event.pointerId;
        beginDrag(element, event.clientX, event.clientY);
        try {
          element.setPointerCapture(event.pointerId);
        } catch {
          // Ignore capture failures
        }
      }}
      onPointerMove={(event) => {
        const state = position.current;
        if (event.pointerType !== "mouse" || !state.dragging || event.pointerId !== state.pointerId) return;
        updateDrag(event.clientX, event.clientY);
      }}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") return;
        if (position.current.dragging) stopDragging(event.currentTarget);
      }}
      onPointerCancel={(event) => {
        if (event.pointerType !== "mouse") return;
        if (position.current.dragging) stopDragging(event.currentTarget);
      }}
      onContextMenu={(event) => {
        if (position.current.pending || position.current.dragging) {
          event.preventDefault();
        }
      }}
    >
      {children}
    </div>
  );
}
