import { useRef, type MouseEvent, type TouchEvent, type DragEvent } from "react";

/**
 * Shared horizontal mouse + touch drag-to-slide hook for car galleries, lightboxes, and product cards.
 */
export function useDragSlider(thresholdPx = 25) {
  const dragStartRef = useRef<{ key: string; x: number } | null>(null);
  const suppressClickRef = useRef<boolean>(false);

  const markSuppressed = () => {
    suppressClickRef.current = true;
    setTimeout(() => {
      suppressClickRef.current = false;
    }, 150);
  };

  const finishDrag = (
    key: string,
    clientX: number,
    totalImages: number,
    onPrev: () => void,
    onNext: () => void
  ) => {
    if (!dragStartRef.current || dragStartRef.current.key !== key) return;
    const diff = clientX - dragStartRef.current.x;
    dragStartRef.current = null;
    if (Math.abs(diff) > thresholdPx && totalImages > 1) {
      markSuppressed();
      if (diff < 0) {
        onNext();
      } else {
        onPrev();
      }
    }
  };

  const getDragProps = (
    key: string,
    totalImages: number,
    onPrev: () => void,
    onNext: () => void
  ) => ({
    style: { touchAction: "pan-y" as const },
    onTouchStart: (e: TouchEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("button, a")) return;
      const clientX = e.touches[0]?.clientX;
      if (typeof clientX === "number") {
        dragStartRef.current = { key, x: clientX };
      }
    },
    onTouchEnd: (e: TouchEvent) => {
      const clientX = e.changedTouches[0]?.clientX;
      if (typeof clientX === "number") {
        finishDrag(key, clientX, totalImages, onPrev, onNext);
      }
    },
    onMouseDown: (e: MouseEvent) => {
      if (e.button !== 0) return;
      if (e.target instanceof HTMLElement && e.target.closest("button, a")) return;
      dragStartRef.current = { key, x: e.clientX };
    },
    onMouseUp: (e: MouseEvent) => {
      finishDrag(key, e.clientX, totalImages, onPrev, onNext);
    },
    onMouseLeave: (e: MouseEvent) => {
      if (dragStartRef.current && dragStartRef.current.key === key) {
        finishDrag(key, e.clientX, totalImages, onPrev, onNext);
      }
    },
    onDragStart: (e: DragEvent) => e.preventDefault(),
  });

  const consumeSuppressedClick = (): boolean => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return true;
    }
    return false;
  };

  return { getDragProps, consumeSuppressedClick };
}
