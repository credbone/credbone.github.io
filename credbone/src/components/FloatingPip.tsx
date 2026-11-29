import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Tooltip from "./tooltip";

// Floating picture-in-picture card. It floats over its positioned parent (one with
// data-contain or data-position="relative") and can be dragged anywhere inside it, staying
// where it's dropped. A tap that doesn't drag calls onTap, and buttons inside the card
// still get their clicks (the pointer is only captured once a drag starts). The position is remembered
// across visits under storageKey.
//
// The position is kept as a distance from the nearest side horizontally and vertically
// (e.g. 20px from the right, 100px from the bottom), not as raw x/y, so a card dropped near
// the right edge stays near it when the parent resizes. It's always kept inside the parent.

export interface PipPlacement {
  fromRight: boolean;
  x: number; // distance from the left, or from the right when fromRight
  fromBottom: boolean;
  y: number; // distance from the top, or from the bottom when fromBottom
}

// Pointer travel (px) before a press counts as a drag rather than a tap
const DRAG_THRESHOLD = 5;

// Throw: on release the card coasts on with the pointer's speed and slows down.
// Speed is read over the last VELOCITY_WINDOW ms of the drag. FRICTION is the share of
// speed kept per 16ms frame (lower = shorter glide); it stops below MIN_SPEED (px/ms)
const VELOCITY_WINDOW = 80;
const FRICTION = 0.85;
const MIN_SPEED = 0.05;
// Cap on the release speed (px/ms), so a flick can't fling it across the screen
const MAX_SPEED = 2.5;

interface FloatingPipProps {
  children: React.ReactNode;
  // localStorage key for the last position; without it the position isn't remembered
  storageKey?: string;
  // Minimum distance (px) from the parent's edges, and the default distance from the right
  inset?: number;
  // Default distance from the bottom edge, e.g. to clear a floating toolbar
  insetBottom?: number;
  onTap?: () => void;
  // Tooltip text and accessible name
  label?: string;
}

const readPlacement = (
  key: string | undefined,
  fallback: PipPlacement,
): PipPlacement => {
  if (!key) return fallback;
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    const isValid =
      saved &&
      typeof saved.fromRight === "boolean" &&
      typeof saved.fromBottom === "boolean" &&
      Number.isFinite(saved.x) &&
      Number.isFinite(saved.y);
    return isValid ? saved : fallback;
  } catch {
    return fallback;
  }
};

const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), Math.max(min, max));

const FloatingPip: React.FC<FloatingPipProps> = ({
  children,
  storageKey,
  inset = 20,
  insetBottom = inset,
  onTap,
  label,
}) => {
  const pipRef = useRef<HTMLDivElement>(null);
  const [placement, setPlacement] = useState<PipPlacement>(() =>
    readPlacement(storageKey, {
      fromRight: true,
      x: inset,
      fromBottom: true,
      y: insetBottom,
    }),
  );
  // Parent and card sizes; null until measured (the card stays hidden until then)
  const [frame, setFrame] = useState<{ W: number; H: number; w: number; h: number } | null>(
    null,
  );
  // Live position while dragging; null when resting
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);

  const pressRef = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
    dragging: boolean;
    // The press stopped a glide: catching it isn't a tap
    caught: boolean;
  } | null>(null);

  // Recent drag positions with timestamps, for the release speed
  const samplesRef = useRef<{ x: number; y: number; t: number }[]>([]);
  // Running glide after a throw
  const glideRef = useRef<number | null>(null);
  const stopGlide = () => {
    if (glideRef.current !== null) cancelAnimationFrame(glideRef.current);
    glideRef.current = null;
  };
  useEffect(() => stopGlide, []);

  // Measure the parent and the card, and again whenever either resizes
  useLayoutEffect(() => {
    const pip = pipRef.current;
    const parent = pip?.parentElement;
    if (!pip || !parent) return;
    const measure = () =>
      setFrame({
        W: parent.clientWidth,
        H: parent.clientHeight,
        w: pip.offsetWidth,
        h: pip.offsetHeight,
      });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(parent);
    ro.observe(pip);
    return () => ro.disconnect();
  }, []);

  // Top-left position (px) inside the parent, kept within the insets
  const maxX = frame ? frame.W - frame.w - inset : 0;
  const maxY = frame ? frame.H - frame.h - inset : 0;
  const restPos = () => {
    if (!frame) return { x: 0, y: 0 };
    const x = placement.fromRight ? frame.W - frame.w - placement.x : placement.x;
    const y = placement.fromBottom ? frame.H - frame.h - placement.y : placement.y;
    return { x: clamp(x, inset, maxX), y: clamp(y, inset, maxY) };
  };

  // Keep the card where it is, measured from the nearer side on each axis. Runs only when
  // a drag (or its glide) ends, so that's the only time the position is saved: until the
  // card is moved, nothing is stored and the default stays in effect
  const commitPlacement = (p: { x: number; y: number }) => {
    if (!frame) return;
    const fromRight = p.x + frame.w / 2 > frame.W / 2;
    const fromBottom = p.y + frame.h / 2 > frame.H / 2;
    const next: PipPlacement = {
      fromRight,
      x: fromRight ? frame.W - frame.w - p.x : p.x,
      fromBottom,
      y: fromBottom ? frame.H - frame.h - p.y : p.y,
    };
    setPlacement(next);
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // storage unavailable: keep the in-memory position
    }
  };

  // Coast from p at speed v (px/ms), slowing by FRICTION; an edge stops that axis
  const glide = (p: { x: number; y: number }, v: { x: number; y: number }) => {
    let pos = p;
    let vel = v;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(now - last, 32);
      last = now;
      const x = clamp(pos.x + vel.x * dt, inset, maxX);
      const y = clamp(pos.y + vel.y * dt, inset, maxY);
      const keep = Math.pow(FRICTION, dt / 16);
      vel = {
        x: x === pos.x + vel.x * dt ? vel.x * keep : 0,
        y: y === pos.y + vel.y * dt ? vel.y * keep : 0,
      };
      pos = { x, y };
      if (Math.hypot(vel.x, vel.y) < MIN_SPEED) {
        glideRef.current = null;
        commitPlacement(pos);
        setDragPos(null);
        return;
      }
      setDragPos(pos);
      glideRef.current = requestAnimationFrame(step);
    };
    glideRef.current = requestAnimationFrame(step);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    // Catching it mid-glide picks it up where it is
    const caught = glideRef.current !== null;
    stopGlide();
    samplesRef.current = [];
    const start = dragPos ?? restPos();
    pressRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: start.x,
      startY: start.y,
      dragging: false,
      caught,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const press = pressRef.current;
    if (!press || !frame) return;
    const dx = e.clientX - press.pointerX;
    const dy = e.clientY - press.pointerY;
    if (!press.dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    if (!press.dragging) {
      // Capture only once it's a drag, so a tap still clicks buttons inside the card
      e.currentTarget.setPointerCapture(e.pointerId);
      press.dragging = true;
    }
    const next = {
      x: clamp(press.startX + dx, inset, maxX),
      y: clamp(press.startY + dy, inset, maxY),
    };
    const now = performance.now();
    samplesRef.current = [
      ...samplesRef.current.filter((s) => now - s.t <= VELOCITY_WINDOW),
      { ...next, t: now },
    ];
    setDragPos(next);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const press = pressRef.current;
    pressRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!press) return;

    if (!press.dragging) {
      // A tap that caught it mid-glide: keep it where it stopped
      if (dragPos) {
        commitPlacement(dragPos);
        setDragPos(null);
      }
      if (e.type === "pointerup" && !press.caught) onTap?.();
      return;
    }

    if (!frame || !dragPos) {
      setDragPos(null);
      return;
    }

    // Release speed over the last moments of the drag. A pointer that paused before
    // letting go has no recent samples, so it just stays where dropped
    const now = performance.now();
    const recent = samplesRef.current.filter((s) => now - s.t <= VELOCITY_WINDOW);
    samplesRef.current = [];
    const first = recent[0];
    const lastSample = recent[recent.length - 1];
    const span = first && lastSample ? lastSample.t - first.t : 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (span > 0 && !reduceMotion) {
      let vx = (lastSample.x - first.x) / span;
      let vy = (lastSample.y - first.y) / span;
      const speed = Math.hypot(vx, vy);
      if (speed > MAX_SPEED) {
        vx = (vx / speed) * MAX_SPEED;
        vy = (vy / speed) * MAX_SPEED;
      }
      if (speed >= MIN_SPEED) {
        glide(dragPos, { x: vx, y: vy });
        return;
      }
    }

    commitPlacement(dragPos);
    setDragPos(null);
  };

  // Keyboard: Enter/Space acts as a tap
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (onTap && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onTap?.();
    }
  };

  const isDragging = dragPos !== null;
  const pos = dragPos ?? restPos();

  return (
    <group
      ref={pipRef}
      data-position="absolute"
      data-top="0"
      data-left="0"
      data-width="auto"
      data-index="3"
      data-touch-action="none"
      data-user-select="none"
      data-cursor={isDragging ? "grabbing" : "grab"}
      data-opacity={frame ? undefined : "0"}
      // A button only when tapping the card does something
      role={onTap ? "button" : undefined}
      tabIndex={onTap ? 0 : undefined}
      aria-label={label}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
      style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
    >
      {label ? (
        <Tooltip content={label} delay={500} disabled={isDragging}>
          <group data-width="auto">{children}</group>
        </Tooltip>
      ) : (
        children
      )}
    </group>
  );
};

export default FloatingPip;
