import React, { useId, useLayoutEffect, useRef, useState } from "react";
import { CountEasing, easings } from "./Counter";

interface MorphTextProps {
  text: string; // The string to show; a change morphs the previous one into it
  duration?: number; // ms, default 1000
  easing?: CountEasing; // Same curves as Count. Default "linear"
  // How the outgoing text lines up with the incoming one; match the surrounding text alignment
  align?: "start" | "center";
  appear?: boolean; // Default true: morph in from empty on mount. False shows the first text as is
  onComplete?: () => void; // Called once each morph settles (also on an instant reduced-motion swap)
}

const MAX_BLUR = 20; // px; past this the layer is too faint to survive the threshold anyway
const THRESHOLD_SLOPE = 255; // alpha multiplier: higher = harder goo edge
const THRESHOLD_PIVOT = 0.55; // alpha that maps to itself: above it goes solid, below it vanishes
const RELAX_FROM = 0.8; // share of the morph after which the threshold eases back to normal edges

// Alpha row of the threshold matrix. relax 0 = full threshold, 1 = identity (untouched alpha).
// The slope shrinks geometrically around the pivot, so edges soften evenly back to anti-aliasing
const thresholdMatrix = (relax: number) => {
  const slope = Math.pow(THRESHOLD_SLOPE, 1 - relax);
  const offset = -THRESHOLD_PIVOT * (slope - 1);
  return `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${slope} ${offset}`;
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Blur grows towards infinity as a layer's share drops to 0; opacity eases in faster
const layerStyle = (fraction: number) => ({
  filter: `blur(${Math.min(8 / Math.max(fraction, 0.0001) - 8, MAX_BLUR)}px)`,
  opacity: `${Math.pow(fraction, 0.4) * 100}%`,
});

// Gooey text morph: the old and new strings are stacked, cross-blurred, then run
// together through an alpha threshold filter so the shapes melt into each other.
// Near the end the threshold relaxes to identity, so the hand-off to plain text is seamless.
const MorphText: React.FC<MorphTextProps> = ({
  text,
  duration = 1000,
  easing = "linear",
  align = "start",
  appear = true,
  onComplete,
}) => {
  const filterId = `morph-${useId().replace(/:/g, "")}`;
  const rootRef = useRef<HTMLElement>(null);
  const matrixRef = useRef<SVGFEColorMatrixElement>(null);
  // JSX types <text> as SVG text; at runtime it is an HTML custom tag. Only .style is used
  const inRef = useRef<SVGTextElement>(null);
  const outRef = useRef<SVGTextElement>(null);
  // Starts empty, so the first value morphs in from nothing. Without appear it starts on
  // the first text, which the effect then treats as already settled. Only read on mount
  const shown = useRef(appear ? "" : text);
  const [previous, setPrevious] = useState("");
  // Time progress of the running morph, 1 when settled
  const progress = useRef(1);
  // Eased share of the incoming layer at that progress, 1 when settled
  const share = useRef(1);
  // Share the outgoing layer starts from: 1 normally, less when taking over an interrupted morph
  const outStart = useRef(1);
  // Read at start, so a new duration or easing applies to the next morph without replaying this one
  const durationRef = useRef(duration);
  durationRef.current = duration;
  const easingRef = useRef(easing);
  easingRef.current = easing;
  // Kept in a ref so a new callback identity doesn't restart a running morph
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Only a text change starts a morph. Layout effect, so the outgoing string and the
  // first frame's styles land before paint (no flash)
  useLayoutEffect(() => {
    const root = rootRef.current;
    const matrix = matrixRef.current;
    const layerIn = inRef.current;
    const layerOut = outRef.current;
    if (!root || !matrix || !layerIn || !layerOut) return;

    let startFraction = 0;
    if (text !== shown.current) {
      // Mid-morph, keep whichever text is more visible as the outgoing one, at its current share
      const inShare = share.current;
      const outShare = outStart.current * (1 - inShare);
      if (inShare >= outShare) {
        setPrevious(shown.current);
        outStart.current = inShare;
      } else {
        outStart.current = outShare;
      }
      shown.current = text;
    } else if (progress.current >= 1) {
      return; // Already settled on this text
    } else {
      startFraction = progress.current; // Effect re-ran mid-morph (e.g. StrictMode): resume
    }

    const settle = () => {
      progress.current = 1;
      share.current = 1;
      root.style.filter = "";
      layerIn.style.filter = "";
      layerIn.style.opacity = "";
      layerOut.style.opacity = "0";
      onCompleteRef.current?.();
    };

    const morphDuration = durationRef.current;
    if (morphDuration <= 0 || prefersReducedMotion()) {
      settle();
      return;
    }

    const ease = easings[easingRef.current] ?? easings.linear;

    // fraction is time progress; the layers and the threshold follow its eased share
    const apply = (fraction: number) => {
      const eased = ease(fraction);
      progress.current = fraction;
      share.current = eased;
      Object.assign(layerIn.style, layerStyle(eased));
      Object.assign(layerOut.style, layerStyle(outStart.current * (1 - eased)));
      const relax = Math.max((eased - RELAX_FROM) / (1 - RELAX_FROM), 0);
      matrix.setAttribute("values", thresholdMatrix(relax));
    };

    root.style.filter = `url(#${filterId})`;
    apply(startFraction);
    const startTime = performance.now() - startFraction * morphDuration;
    let frame: number;

    const step = (now: number) => {
      const fraction = Math.min((now - startTime) / morphDuration, 1);
      if (fraction < 1) {
        apply(fraction);
        frame = requestAnimationFrame(step);
      } else {
        settle();
      }
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [text, filterId]);

  return (
    // A block-level root (not an inline <text>): both layers then get the same
    // line box, so the absolute outgoing layer lines up with the in-flow one
    <group ref={rootRef} data-width="auto" data-wrap="no">
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        focusable="false"
        data-position="absolute"
      >
        <defs>
          {/* Alpha threshold: pixels above ~55% opacity go solid, the rest vanish.
              Values are rewritten per frame while the threshold relaxes */}
          <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
            <feColorMatrix
              ref={matrixRef}
              in="SourceGraphic"
              type="matrix"
              values={thresholdMatrix(0)}
            />
          </filter>
        </defs>
      </svg>
      <text ref={inRef}>
        {text}
      </text>
      <text
        ref={outRef}
        aria-hidden="true"
        data-position="absolute"
        data-top="0"
        data-left={align === "start" ? "0" : undefined}
        data-align-center={align === "center" ? "x" : undefined}
      >
        {previous}
      </text>
    </group>
  );
};

export default MorphText;
