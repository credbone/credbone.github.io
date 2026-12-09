import React from "react";

interface GaugeZoomProps {
  value: number;
  max: number;
  size: number;
  strokecolor?:string;
  /** Tick ring rotation duration, ms */
  ringDuration?: number;
  /** Number labels rotation duration, ms */
  labelDuration?: number;
  /** Value arc (stroke) duration, ms */
  arcDuration?: number;
  /** Value arc delay, ms. Restarts on every value change, so keep 0 for drag-driven values */
  arcDelay?: number;
  /** CSS timing function shared by all layers */
  easing?: string;
}

// Tick marks, in viewBox units (0 0 140 140, center 70,70)
const CENTER = 70;
const TICK_WIDTH = 0.25;
const TICK_INNER = 40;
const MAJOR_STEP = 30; // degrees
const MAJOR_OUTER = 50;
const MINOR_STEP = 5; // degrees
const MINOR_OUTER = 45;

const round = (n: number) => Math.round(n * 1000) / 1000;

const tickLine = (deg: number, inner: number, outer: number) => {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x1: round(CENTER + inner * cos),
    y1: round(CENTER + inner * sin),
    x2: round(CENTER + outer * cos),
    y2: round(CENTER + outer * sin),
  };
};

const MAJOR_TICKS = Array.from({ length: 360 / MAJOR_STEP }, (_, i) =>
  tickLine(i * MAJOR_STEP, TICK_INNER, MAJOR_OUTER)
);

const MINOR_TICKS = Array.from({ length: 360 / MINOR_STEP }, (_, i) => i * MINOR_STEP)
  .filter((deg) => deg % MAJOR_STEP !== 0)
  .map((deg) => tickLine(deg, TICK_INNER, MINOR_OUTER));

// Degree labels. Font size is in viewBox units on purpose: labels must scale
// with the dial and keep their place on the ring, not follow the user's --text.
const LABEL_STEP = 30; // degrees
const LABEL_RADIUS = 60; // distance from center to the label's center
const LABEL_SIZE = 6.5;
const LABEL_DY = "0.35em"; // half of Gilroy's cap height (0.7em): centers digits on the point

// Each label is set upright at the top and rotated into place, clockwise
const LABELS = Array.from({ length: 360 / LABEL_STEP }, (_, i) => i * LABEL_STEP);


const GaugeZoom: React.FC<GaugeZoomProps> = ({
  value,
  max,
  size,
  strokecolor,
  ringDuration = 725,
  labelDuration = 325,
  arcDuration = 325,
  arcDelay = 400,
  easing = "ease",
}) => {
  const ratio = value / max || 0;
  // Ring: the arc starts at 3 o'clock, so it needs the extra -90 to end at the top
  const rotation = -ratio * 360 - 90;
  // Labels are laid out from the top already, so the current value lands under the marker
  const labelRotation = -ratio * 360;
  // const radius = size / 2 - 15;
  // const circumference = 2 * Math.PI * radius;
  // const offset = circumference - (value / max) * circumference;

  //const maskid = useId();


  const StrokeColor = strokecolor || "main-alpha-50";

  return (
    <svg
    data-align-center="x"
      data-position="absolute"
      preserveAspectRatio="none"
      height="200%"
      //  width="100%"
      viewBox="0 0 140 140"
      xmlns="http://www.w3.org/2000/svg"

      //   data-rotate="-225"
    >
      <g
        fill="currentColor"
        style={{
          transform: `rotate(${rotation}deg)`,
          transformOrigin: "50% 50%",
          transitionDuration: `${ringDuration}ms`,
          transitionTimingFunction: easing,
        }}
        data-transition-prop="transform"
      >
        

        <g data-opacity="60" stroke="currentColor" strokeWidth={TICK_WIDTH}>
          {MAJOR_TICKS.map((t, i) => (
            <line key={i} {...t} />
          ))}
        </g>

        <g data-opacity="30" stroke="currentColor" strokeWidth={TICK_WIDTH}>
          {MINOR_TICKS.map((t, i) => (
            <line key={i} {...t} />
          ))}
        </g>


        <circle
        //fill="red"
          //      data-opacity="0"
          cx="50%"
          cy="50%"
          r="45"
          stroke="currentcolor"
          data-stroke={StrokeColor}
          strokeWidth="10"
          fill="none"
          pathLength="100"
          strokeDasharray={`${ratio * 100} 100`}
          style={{
            transitionDuration: `${arcDuration}ms`,
            transitionDelay: `${arcDelay}ms`,
            transitionTimingFunction: easing,
          }}
          data-transition-prop="stroke-dasharray"
        />




      </g>



      

      <g
        fill="currentColor"
        fontSize={LABEL_SIZE}
        textAnchor="middle"
        data-weight="300"
        data-font-feature="tnum"
        data-opacity="10"
        style={{
          transform: `rotate(${labelRotation}deg)`,
          transformOrigin: "50% 50%",
          transitionDuration: `${labelDuration}ms`,
          transitionTimingFunction: easing,
        }}
        data-transition-prop="transform"
      >
        {LABELS.map((deg) => (
          <text
            key={deg}
            x={CENTER}
            y={CENTER - LABEL_RADIUS}
            dy={LABEL_DY}
            transform={`rotate(${deg} ${CENTER} ${CENTER})`}
          >
            {deg}
          </text>
        ))}
      </g>

      <line
        x1={CENTER} y1={0} x2={CENTER} y2={20}
        data-stroke="ember"
        strokeWidth={TICK_WIDTH}
      />
      <line
        x1={CENTER} y1={30} x2={CENTER} y2={45}
        data-opacity="10"
        stroke="currentColor"
        strokeWidth={TICK_WIDTH}
      />


    </svg>
  );
};

export default GaugeZoom;
