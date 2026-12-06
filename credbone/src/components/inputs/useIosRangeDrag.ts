import { useEffect, useRef } from "react";
import { isIOS } from "react-device-detect";

// iOS-only touch handling for CustomSlider.
// iOS Safari only drags a range input from its thumb, and a touch on the thumb
// blocks page scrolling even when the thumb is invisible. So on iOS the slider
// turns the native input's pointer events off and this hook owns all touch on
// the slider's root, like Android Chrome:
// - sideways swipe: on lock the value goes to the touch point, then follows the finger
// - vertical swipe: left to the browser (the root has touch-action: pan-y)
// - tap: the value goes to the tap point
// The handle is decoration here; grabbing it gets no special treatment.
// Horizontal sliders only. Everywhere else the hook attaches nothing.

interface IosRangeDragOptions {
  start: number;
  end: number;
  step?: number;
  value: number;
  thumbWidth: number; // px, unscaled (the slider's handlerWidth)
  disabled?: boolean;
  onValueChange: (value: number) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}

const LOCK_DISTANCE = 8; // px of travel before deciding sideways vs vertical

const stepDecimals = (step: number) => {
  const text = String(step);
  const dot = text.indexOf(".");
  return dot === -1 ? 0 : text.length - dot - 1;
};

export const useIosRangeDrag = (
  rootRef: React.RefObject<HTMLElement>,
  inputRef: React.RefObject<HTMLInputElement>,
  options: IosRangeDragOptions
) => {
  const live = useRef(options);
  live.current = options;

  useEffect(() => {
    const root = rootRef.current;
    const input = inputRef.current;
    if (!isIOS || !root || !input) return;

    let touchId: number | null = null;
    let mode: "idle" | "pending" | "drag" = "idle";
    let startX = 0;
    let startY = 0;
    let trackStart = 0; // screen x of the thumb center at the min value
    let span = 0; // px of thumb-center travel from start to end

    // Absolute: the thumb center goes under the finger
    const setValueAt = (x: number) => {
      const { start, end, value, onValueChange } = live.current;
      if (span <= 0) return;
      const step = live.current.step ?? 1; // native range default
      let next = start + ((x - trackStart) / span) * (end - start);
      if (step > 0) {
        next = start + Math.round((next - start) / step) * step;
        next = Number(next.toFixed(stepDecimals(step)));
      }
      next = Math.min(Math.max(next, Math.min(start, end)), Math.max(start, end));
      if (next !== value) onValueChange(next);
    };

    const findTouch = (list: TouchList) =>
      Array.from(list).find((t) => t.identifier === touchId);

    const onTouchStart = (e: TouchEvent) => {
      if (mode === "drag") return; // a second finger doesn't restart the drag
      if (e.touches.length > 1 || live.current.disabled) {
        mode = "idle";
        touchId = null;
        return;
      }
      const touch = e.changedTouches[0];
      // Measured from the input: with fillProps it's wider than the root
      const rect = input.getBoundingClientRect();
      const scale = input.offsetWidth ? rect.width / input.offsetWidth : 1;
      const thumb = live.current.thumbWidth * scale;
      touchId = touch.identifier;
      mode = "pending";
      startX = touch.clientX;
      startY = touch.clientY;
      trackStart = rect.left + thumb / 2;
      span = rect.width - thumb;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (mode === "idle") return;
      const touch = findTouch(e.changedTouches);
      if (!touch) return;

      if (mode === "pending") {
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < LOCK_DISTANCE) return;
        if (Math.abs(dx) <= Math.abs(dy)) {
          mode = "idle"; // vertical: the page scrolls
          return;
        }
        mode = "drag";
        live.current.onDragStart();
      }

      if (e.cancelable) e.preventDefault(); // no diagonal page drift mid-drag
      setValueAt(touch.clientX);
    };

    const onTouchEnd = (e: TouchEvent) => {
      const touch = findTouch(e.changedTouches);
      if (!touch) return;
      if (mode === "pending") {
        // Tap: start, change and end in one go, so the handle glides there
        live.current.onDragStart();
        setValueAt(touch.clientX);
        live.current.onDragEnd();
      } else if (mode === "drag") {
        live.current.onDragEnd();
      }
      mode = "idle";
      touchId = null;
    };

    const onTouchCancel = (e: TouchEvent) => {
      if (!findTouch(e.changedTouches)) return;
      if (mode === "drag") live.current.onDragEnd();
      mode = "idle";
      touchId = null;
    };

    root.addEventListener("touchstart", onTouchStart, { passive: true });
    root.addEventListener("touchmove", onTouchMove, { passive: false });
    root.addEventListener("touchend", onTouchEnd);
    root.addEventListener("touchcancel", onTouchCancel);

    return () => {
      root.removeEventListener("touchstart", onTouchStart);
      root.removeEventListener("touchmove", onTouchMove);
      root.removeEventListener("touchend", onTouchEnd);
      root.removeEventListener("touchcancel", onTouchCancel);
    };
  }, [rootRef, inputRef]);
};
