import { useCallback, useEffect, useRef, useState, type CSSProperties, type DragEvent, type MouseEvent, type TouchEvent } from "react";

interface ActiveDragSession {
  key: string;
  mode: "mouse" | "touch";
  startX: number;
  startY: number;
  lastX: number;
  moved: boolean;
  axis: "pending" | "horizontal" | "vertical";
  totalImages: number;
  onPrev: () => void;
  onNext: () => void;
}

interface VisualDragState {
  key: string;
  offsetX: number;
}

const INTERACTIVE_SELECTOR = "button, a, input, select, textarea, [role='button'][data-no-drag='true']";

export function useDragSlider(thresholdPx = 28) {
  const sessionRef = useRef<ActiveDragSession | null>(null);
  const suppressedClickRef = useRef(false);
  const clearClickTimerRef = useRef<number | null>(null);
  const [dragState, setDragState] = useState<VisualDragState | null>(null);

  const scheduleClearSuppressedClick = useCallback(() => {
    if (clearClickTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(clearClickTimerRef.current);
    }
    if (typeof window !== "undefined") {
      clearClickTimerRef.current = window.setTimeout(() => {
        suppressedClickRef.current = false;
        clearClickTimerRef.current = null;
      }, 120);
    }
  }, []);

  const finishSession = useCallback(
    (endX?: number) => {
      const session = sessionRef.current;
      if (!session) return;
      sessionRef.current = null;
      setDragState(null);

      const finalX = typeof endX === "number" ? endX : session.lastX;
      const diffX = finalX - session.startX;

      if (session.moved || Math.abs(diffX) > 6) {
        suppressedClickRef.current = true;
        scheduleClearSuppressedClick();
      }

      if (session.axis !== "vertical" && session.totalImages > 1 && Math.abs(diffX) >= thresholdPx) {
        if (diffX < 0) {
          session.onNext();
        } else {
          session.onPrev();
        }
      }
    },
    [scheduleClearSuppressedClick, thresholdPx]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleWindowMouseMove = (e: globalThis.MouseEvent) => {
      const session = sessionRef.current;
      if (!session || session.mode !== "mouse") return;

      const dx = e.clientX - session.startX;
      const dy = e.clientY - session.startY;
      session.lastX = e.clientX;

      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        session.moved = true;
      }

      if (session.axis === "pending" && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
        session.axis = Math.abs(dx) >= Math.abs(dy) ? "horizontal" : "vertical";
      }

      if (session.axis === "horizontal" && session.totalImages > 1) {
        const clamped = Math.max(-160, Math.min(160, dx * 0.72));
        setDragState({ key: session.key, offsetX: clamped });
      }
    };

    const handleWindowMouseUp = (e: globalThis.MouseEvent) => {
      const session = sessionRef.current;
      if (!session || session.mode !== "mouse") return;
      finishSession(e.clientX);
    };

    const handleWindowTouchMove = (e: globalThis.TouchEvent) => {
      const session = sessionRef.current;
      if (!session || session.mode !== "touch") return;
      const touch = e.touches[0];
      if (!touch) return;

      const dx = touch.clientX - session.startX;
      const dy = touch.clientY - session.startY;
      session.lastX = touch.clientX;

      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        session.moved = true;
      }

      if (session.axis === "pending" && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
        session.axis = Math.abs(dx) >= Math.abs(dy) ? "horizontal" : "vertical";
      }

      if (session.axis === "vertical") {
        // Yield cleanly to vertical page scrolling
        sessionRef.current = null;
        setDragState(null);
        return;
      }

      if (session.axis === "horizontal" && session.totalImages > 1) {
        if (e.cancelable) e.preventDefault();
        const clamped = Math.max(-160, Math.min(160, dx * 0.78));
        setDragState({ key: session.key, offsetX: clamped });
      }
    };

    const handleWindowTouchEnd = (e: globalThis.TouchEvent) => {
      const session = sessionRef.current;
      if (!session || session.mode !== "touch") return;
      const endX = e.changedTouches[0]?.clientX ?? session.lastX;
      finishSession(endX);
    };

    window.addEventListener("mousemove", handleWindowMouseMove);
    window.addEventListener("mouseup", handleWindowMouseUp);
    window.addEventListener("blur", handleWindowMouseUp as EventListener);
    window.addEventListener("touchmove", handleWindowTouchMove, { passive: false });
    window.addEventListener("touchend", handleWindowTouchEnd);
    window.addEventListener("touchcancel", handleWindowTouchEnd);

    return () => {
      window.removeEventListener("mousemove", handleWindowMouseMove);
      window.removeEventListener("mouseup", handleWindowMouseUp);
      window.removeEventListener("blur", handleWindowMouseUp as EventListener);
      window.removeEventListener("touchmove", handleWindowTouchMove);
      window.removeEventListener("touchend", handleWindowTouchEnd);
      window.removeEventListener("touchcancel", handleWindowTouchEnd);
      if (clearClickTimerRef.current !== null) {
        window.clearTimeout(clearClickTimerRef.current);
      }
    };
  }, [finishSession]);

  const consumeSuppressedClick = useCallback(() => {
    if (suppressedClickRef.current) {
      suppressedClickRef.current = false;
      if (clearClickTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(clearClickTimerRef.current);
        clearClickTimerRef.current = null;
      }
      return true;
    }
    return false;
  }, []);

  const getDragProps = useCallback(
    (key: string, totalImages: number, onPrev: () => void, onNext: () => void) => ({
      onDragStart: (e: DragEvent) => {
        e.preventDefault();
      },
      onMouseDown: (e: MouseEvent) => {
        if (e.button !== 0 || totalImages <= 1) return;
        const target = e.target as HTMLElement | null;
        if (target?.closest(INTERACTIVE_SELECTOR)) return;

        e.preventDefault();
        suppressedClickRef.current = false;
        sessionRef.current = {
          key,
          mode: "mouse",
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          moved: false,
          axis: "pending",
          totalImages,
          onPrev,
          onNext,
        };
      },
      onTouchStart: (e: TouchEvent) => {
        if (totalImages <= 1) return;
        const target = e.target as HTMLElement | null;
        if (target?.closest(INTERACTIVE_SELECTOR)) return;

        const touch = e.touches[0];
        if (!touch) return;
        suppressedClickRef.current = false;
        sessionRef.current = {
          key,
          mode: "touch",
          startX: touch.clientX,
          startY: touch.clientY,
          lastX: touch.clientX,
          moved: false,
          axis: "pending",
          totalImages,
          onPrev,
          onNext,
        };
      },
    }),
    []
  );

  const getImageStyle = useCallback(
    (key: string): CSSProperties => {
      if (dragState?.key === key) {
        const opacity = Math.max(0.72, 1 - Math.min(0.28, Math.abs(dragState.offsetX) / 420));
        return {
          transform: `translate3d(${dragState.offsetX}px, 0, 0)`,
          opacity,
          transition: "none",
          willChange: "transform",
        };
      }
      return {
        transform: "translate3d(0px, 0, 0)",
        opacity: 1,
        transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease",
      };
    },
    [dragState]
  );

  return {
    getDragProps,
    getImageStyle,
    consumeSuppressedClick,
    activeDragKey: dragState?.key ?? null,
  };
}
