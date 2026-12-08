import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import Ripple from "./Ripple";
import Tooltip from "./tooltip";

export interface CardSliderProps {
  /** One node per slide, shown one at a time. */
  slides: React.ReactNode[];
  /** Word used in the controls' labels: "Previous card", "Show card 2". */
  itemLabel?: string;
  /** "Previous" / "Next" tooltips on the arrows. */
  arrowTooltips?: boolean;
  /** Prev/next arrows: "auto" hides them on touch-first devices, where a
   * swipe moves the slider; "always" and "none" ignore the device. */
  arrows?: "auto" | "always" | "none";
}

// Dots: each sits centered in a fixed cell, so positions are cell × index
const DOT_CELL = 20;
const DOT_SIZE = 8;
// Ms the indicator stays stretched before its trailing edge follows. With the
// .325s edge transition, the whole move ends about when the track's (.525s) does.
const STRETCH_HOLD = 200;

// Touch swipe. Slop and window match TiltedCard's HOLD_SLOP / HOLD_DELAY, so
// a finger is either a swipe here or a hold there, never both.
const SWIPE_SLOP = 8; // px of drift that starts a swipe
const SWIPE_WINDOW = 300; // ms the drift must start within
const SWIPE_DISTANCE = 60; // px past which a release changes slide
const SWIPE_SPEED = 0.3; // px/ms; a faster flick changes slide even if short

const onKey =(action: () => void) => (e: React.KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    action();
  }
};

// One slide at a time in a clipped track, with arrows and dots below.
// The track holds a clone of the last slide before the first and of the first
// after the last, so wrapping keeps sliding the same way. On arrival at a clone
// it snaps, without a transition, to the real slide it copies.
const CardSlider: React.FC<CardSliderProps> = ({
  slides,
  itemLabel = "slide",
  arrowTooltips = false,
  arrows = "auto",
}) => {
  const count = slides.length;
  // Track position: 0 and count + 1 are the clones, 1..count the real slides
  const [pos, setPos] = useState(1);
  const [animate, setAnimate] = useState(true);
  // Track positions the indicator covers, [from, to]. At rest both are pos;
  // a move first stretches it over both cells, then shrinks it onto the target.
  const [span, setSpan] = useState<[number, number]>([1, 1]);
  const shrinkTimer = useRef<number>();

  useEffect(() => () => window.clearTimeout(shrinkTimer.current), []);

  const slideOf = (p: number) => (((p - 1) % count) + count) % count;
  const active = slideOf(pos);
  const atClone = pos === 0 || pos === count + 1;

  const moveTo = (next: number) => {
    // Wait for the snap back from a clone before moving again
    if (atClone || next === pos) return;
    setAnimate(true);
    setPos(next);
    // Leading edge runs ahead to the target, then the trailing edge follows
    window.clearTimeout(shrinkTimer.current);
    setSpan([Math.min(pos, next), Math.max(pos, next)]);
    shrinkTimer.current = window.setTimeout(
      () => setSpan([next, next]),
      STRETCH_HOLD,
    );
  };

  const onTransitionEnd = (e: React.TransitionEvent) => {
    if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
    if (!atClone) return;
    const real = pos === 0 ? count : 1;
    setAnimate(false);
    setPos(real);
    setSpan([real, real]);
  };

  // Touch swipe. A finger that moves past SWIPE_SLOP within SWIPE_WINDOW,
  // mostly sideways, drags the track. One that rests that long is left alone,
  // so a TiltedCard inside can take it as a hold and tilt; that card drops its
  // hold on the same early drift, so the two never both act.
  const viewport = useRef<HTMLElement>(null);
  const touch = useRef<{
    x: number;
    y: number;
    t: number;
    mode: "pending" | "swipe" | "off";
  } | null>(null);
  const [drag, setDrag] = useState(0);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touch.current =
      e.touches.length === 1 && !atClone
        ? { x: t.clientX, y: t.clientY, t: performance.now(), mode: "pending" }
        : null;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    const s = touch.current;
    if (!s || s.mode === "off") return;
    const t = e.touches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    if (s.mode === "pending") {
      if (Math.hypot(dx, dy) <= SWIPE_SLOP) return;
      const early = performance.now() - s.t < SWIPE_WINDOW;
      s.mode = early && Math.abs(dx) > Math.abs(dy) ? "swipe" : "off";
      if (s.mode === "off") return;
      setAnimate(false);
    }
    // At most one slide either way; the clones cover both ends
    const width = viewport.current?.offsetWidth ?? 0;
    const offset = Math.max(-width, Math.min(width, dx));
    setDrag(offset);
    // The indicator's leading edge follows the finger: a full slide's drag
    // stretches it all the way to the next dot
    const progress = width ? -offset / width : 0;
    setSpan(progress >= 0 ? [pos, pos + progress] : [pos + progress, pos]);
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current;
    touch.current = null;
    if (!s || s.mode !== "swipe") return;
    const t = e.changedTouches[0];
    const dx = t ? t.clientX - s.x : drag;
    const speed = Math.abs(dx) / (performance.now() - s.t);
    const width = viewport.current?.offsetWidth ?? 0;
    const far = Math.abs(dx) > Math.min(SWIPE_DISTANCE, width / 4);
    const flick = Math.abs(dx) > SWIPE_SLOP * 2 && speed > SWIPE_SPEED;
    setDrag(0);
    // A cancelled touch (the browser took the gesture) just settles back
    if (e.type === "touchend" && (far || flick)) {
      moveTo(pos + (dx < 0 ? 1 : -1));
    } else {
      setAnimate(true);
      setSpan([pos, pos]);
    }
  };

  if (count === 0) return null;

  const frame = (content: React.ReactNode, hidden: boolean, key: React.Key) => (
    <group
      key={key}
      data-shrink="no"
      data-justify="center"
      // Room for content that grows past its box, like a lifted TiltedCard
      data-space="30"
      aria-hidden={hidden || undefined}
    >
      <group data-width="auto">{content}</group>
    </group>
  );

  // A single slide needs no track or controls
  if (count === 1) return frame(slides[0], false, 0);

  // Slide index at each track position: last clone, the slides, first clone
  const track = [count - 1, ...slides.map((_, i) => i), 0];

  // Same arrow buttons as Carousel3D
  const arrow = (dir: -1 | 1) => {
    if (arrows === "none") return null;
    const button = (
      <group
        data-width="auto"
        // Touch-first devices swipe instead
        data-adaptive={arrows === "auto" ? "pointer" : undefined}
      >
        <Ripple>
          <group
            data-over-color="neutral"
            data-ink-color="neutral"
            data-background="adaptive-gray"
            data-interactive=""
            data-cursor="pointer"
            data-length="36"
            data-height="36"
            data-radius="full"
            data-align="center"
            data-justify="center"
            data-contain=""
            role="button"
            tabIndex={0}
            aria-label={`${dir < 0 ? "Previous" : "Next"} ${itemLabel}`}
            onClick={() => moveTo(pos + dir)}
            onKeyDown={onKey(() => moveTo(pos + dir))}
          >
            <icon>
              {dir < 0 ? (
                <ChevronLeft strokeWidth={1.5} size={20} />
              ) : (
                <ChevronRight strokeWidth={1.5} size={20} />
              )}
            </icon>
          </group>
        </Ripple>
      </group>
    );
    return arrowTooltips ? (
      <Tooltip content={dir < 0 ? "Previous" : "Next"}>{button}</Tooltip>
    ) : (
      button
    );
  };

  return (
    <group data-direction="column" data-align="center" data-gap="15">
      <group
        ref={viewport}
       // data-contain=""
        // Horizontal moves stay with the swipe; vertical ones scroll the page
        data-touch-action="pan-y"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        <group
          data-wrap="no"
          data-transition-prop="transform"
          data-duration={animate ? ".525" : undefined}
          style={{
            transform: `translateX(calc(${-pos * 100}% + ${drag}px))`,
          }}
          onTransitionEnd={onTransitionEnd}
        >
          {track.map((slide, i) => frame(slides[slide], i !== pos, i))}
        </group>
      </group>

      <group data-width="auto" data-align="center" data-gap="15">
        {arrow(-1)}
        {/* Dots in fixed 20px cells */}
        <group data-width="auto" data-align="center" data-wrap="no">
          {slides.map((_, i) => (
            <group
              key={i}
              data-length="20"
              data-height="20"
              data-align="center"
              data-justify="center"
              data-cursor="pointer"
              role="button"
              tabIndex={0}
              aria-label={`Show ${itemLabel} ${i + 1}`}
              aria-current={i === active || undefined}
              onClick={() => moveTo(i + 1)}
              onKeyDown={onKey(() => moveTo(i + 1))}
            >
              <group
                data-length="8"
                data-height="8"
                data-radius="5"
                data-background="text"
                data-opacity="20"
              ></group>
            </group>
          ))}

          {/* Indicator track: the full row length, the pill's height and
              radius. It clips the pills with rounded ends, so a pill leaving
              or entering at the ends is cut to the same shape. Vertically
              it's centered by the row's align-items. */}
          <group
            data-position="absolute"
            data-left="0"
            data-height="8"
            data-radius="5"
            data-contain=""
            data-pointer-event="none"
          >
            {/* Indicator: a dot-sized pill whose left and right edges cover
                `span`, so a move stretches it toward the target and then
                shrinks it there. Copies one row-width to each side make a
                wrap read as the pill leaving one end and entering the other;
                when the track snaps back from a clone they snap with it, out
                of sight. */}
            {[-count, 0, count].map((offset) => {
              const inset = (DOT_CELL - DOT_SIZE) / 2;
              const left = (span[0] - 1 + offset) * DOT_CELL + inset;
              const right = (count - (span[1] + offset)) * DOT_CELL + inset;
              return (
                <group
                  key={offset}
                  data-position="absolute"
                  data-width="auto"
                  data-height="8"
                  data-radius="5"
                  data-background="text"
                  data-transition-prop="position"
                  data-duration={animate ? ".325" : undefined}
                  style={{ left, right }}
                ></group>
              );
            })}
          </group>
        </group>
        {arrow(1)}
      </group>
    </group>
  );
};

export default CardSlider;
