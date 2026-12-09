import React, { useState, useEffect, useRef, useCallback } from "react";
import Ripple from "../components/Ripple";

import { SvgTimerHand } from "../components/icon/svgRes";
import Popover from "../components/popover";

// Dial, in viewBox units (0 0 320 320, center 160,160).
// Lines use round caps, so each one is shortened by half its width to keep the drawn ends on the radii.
const CENTER = 160;
const MAJOR_STEP = 30; // degrees
const MINOR_STEP = 5; // degrees
const MAJOR = { inner: 143, outer: 160, width: 2 };
const MINOR = { inner: 150, outer: 160, width: 1 };
const DIGIT_STEP = 60; // degrees, one label per 10 seconds
const DIGIT_TICK = { inner: 116, outer: 133, width: 2 };
const DIGIT_RADIUS = 97; // distance from center to the digit's center
const DIGIT_SIZE = 24; // viewBox units: digits scale with the dial, not with --text
const DIGIT_DY = "0.35em"; // half of Gilroy's cap height (0.7em): centers digits on the point

type TickSpec = { inner: number; outer: number; width: number };

const round = (n: number) => Math.round(n * 1000) / 1000;

// 0deg is 12 o'clock, clockwise
const point = (deg: number, radius: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return {
    x: round(CENTER + radius * Math.cos(rad)),
    y: round(CENTER + radius * Math.sin(rad)),
  };
};

const tickLine = (deg: number, { inner, outer, width }: TickSpec) => {
  const a = point(deg, inner + width / 2);
  const b = point(deg, outer - width / 2);
  return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
};

const MAJOR_TICKS = Array.from({ length: 360 / MAJOR_STEP }, (_, i) =>
  tickLine(i * MAJOR_STEP, MAJOR)
);

const MINOR_TICKS = Array.from({ length: 360 / MINOR_STEP }, (_, i) => i * MINOR_STEP)
  .filter((deg) => deg % MAJOR_STEP !== 0)
  .map((deg) => tickLine(deg, MINOR));

const DIGIT_ANGLES = Array.from({ length: 360 / DIGIT_STEP }, (_, i) => i * DIGIT_STEP);

const DIGIT_TICKS = DIGIT_ANGLES.map((deg) => tickLine(deg, DIGIT_TICK));

// Upright digits: 6 at the top, then 1 to 5 clockwise
const DIGITS = DIGIT_ANGLES.map((deg, i) => ({
  ...point(deg, DIGIT_RADIUS),
  label: i === 0 ? 360 / DIGIT_STEP : i,
}));

// Hand: one full turn per minute in whole-degree steps
const HAND_STEP_MS = 60000 / 360;

// Static dial face: outer tick ring, then the ember digit ring. Memoized so the
// per-frame time updates don't re-render ~80 static elements.
const Dial = React.memo(() => (
  <svg
    data-position="absolute"
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 320 320"
    fill="none"
    strokeLinecap="round"
  >
    <g stroke="currentColor">
      <g data-opacity="60" strokeWidth={MAJOR.width}>
        {MAJOR_TICKS.map((t, i) => (
          <line key={i} {...t} />
        ))}
      </g>
      <g data-opacity="30" strokeWidth={MINOR.width}>
        {MINOR_TICKS.map((t, i) => (
          <line key={i} {...t} />
        ))}
      </g>
    </g>

    <g data-stroke="ember" strokeWidth={DIGIT_TICK.width}>
      {DIGIT_TICKS.map((t, i) => (
        <line key={i} {...t} />
      ))}
    </g>
    <g
      data-fill="ember"
      fontSize={DIGIT_SIZE}
      textAnchor="middle"
      data-font-feature="tnum"
    >
      {DIGITS.map((d) => (
        <text key={d.label} x={d.x} y={d.y} dy={DIGIT_DY}>
          {d.label}
        </text>
      ))}
    </g>
  </svg>
));

// Minute progress: an ember band under the outer tick ring, from 12 o'clock to the hand.
// Sits below the Dial so the ticks draw over it. Takes the hand's own stepped angle,
// so its end always lines up with the hand, and re-renders only when that changes.
const ARC_RADIUS = (MAJOR.inner + MAJOR.outer) / 2;
const ARC_WIDTH = MAJOR.outer - MAJOR.inner;

const MinuteArc = React.memo(({ angle }: { angle: number }) => (
  <svg
    data-position="absolute"
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 320 320"
    fill="none"
  >
    <circle
      cx={CENTER}
      cy={CENTER}
      r={ARC_RADIUS}
      data-stroke="ember"
      data-opacity="20"
      strokeWidth={ARC_WIDTH}
      pathLength={360}
      strokeDasharray={`${angle % 360} 360`}
      transform={`rotate(-90 ${CENTER} ${CENTER})`}
    />
  </svg>
));

// Split-seconds hand: a faint copy of the hand that stays where the latest lap was
// taken while the main hand runs on, like a chronograph's rattrapante. Moves on at the
// next lap; gone on reset. Re-renders only when the latest lap changes.
// Disabled for now; re-enable together with its use in the dial below.
// const SplitHand = React.memo(({ time }: { time: number }) => (
//   <group
//     data-position="absolute"
//     data-height="fit"
//     data-opacity="30"
//     // Same stepped angle as the hand, so it starts exactly under it
//     style={{ transform: `rotate(${Math.floor(time / HAND_STEP_MS)}deg)` }}
//   >
//     <SvgTimerHand />
//   </group>
// ));

function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const centis = Math.floor((ms % 1000) / 10);
  return `${String(minutes).padStart(2, "0")} : ${String(seconds).padStart(2, "0")} . ${String(centis).padStart(2, "0")}`;
}

const bottomsheetConfig = {

  "data-direction": "column",
  "data-wrap": "no",
  "data-space": "0",
  "data-scrollbar": "none",
};

const StopWatch: React.FC = () => {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<{ index: number; time: number }[]>([]);

  const startedAtRef = useRef<number | null>(null);
  const baseElapsedRef = useRef(0);

  // Bumped on reset to remount the hand, which replays its "reset" bounce keyframe
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    if (!running) return;
    let id = 0;
    const tick = () => {
      setElapsed(
        baseElapsedRef.current +
          (Date.now() - (startedAtRef.current ?? Date.now())),
      );
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [running]);

  const handleStart = useCallback(() => {
    if (running) return;
    startedAtRef.current = Date.now();
    setRunning(true);
  }, [running]);

  const handleStop = useCallback(() => {
    if (!running) return;
    baseElapsedRef.current += Date.now() - (startedAtRef.current ?? Date.now());
    setElapsed(baseElapsedRef.current);
    setRunning(false);
  }, [running]);

  const handleReset = useCallback(() => {
    setRunning(false);
    baseElapsedRef.current = 0;
    startedAtRef.current = null;
    setElapsed(0);
    setLaps([]);
    setResetKey((k) => k + 1);
  }, []);

  // Cumulative, never wraps at 360: the hand always moves forward while running
  const handAngle = Math.floor(elapsed / HAND_STEP_MS);

  const handleLap = useCallback(() => {
    const snapshot =
      baseElapsedRef.current +
      (startedAtRef.current != null ? Date.now() - startedAtRef.current : 0);
    setLaps((prev) => [{ index: prev.length + 1, time: snapshot }, ...prev]);
  }, []);

  const isIdle = elapsed === 0 && !running;
  const isRunning = running;
  const isPaused = elapsed > 0 && !running;

  return (
    <group data-gap="10" data-space="10">
      <group
        data-index="2"
        data-height="auto"
        data-max-height="fit"
        //  data-border=""
        data-contain=""
        data-space-top="0"
        //  data-elevation="2"
        data-radius="full"
        // data-background="text"
        // data-color="main-background"
      >
        <group data-direction="column" data-space="15">
          <group data-ratio="1:1">
            <MinuteArc angle={handAngle} />
            <Dial />
            {/* {laps.length > 0 && <SplitHand time={laps[0].time} />} */}

            {/* ── Hand: rotation follows elapsed. The "reset" keyframe (180° to 0° with a
                 bounce) overrides it while it plays, on mount and after each reset ── */}
            <group
              key={resetKey}
              data-position="absolute"
              data-height="fit"
              data-animation-name="reset"
              data-animation-duration="3"
              style={{ transform: `rotate(${handAngle}deg)` }}
            >
              <SvgTimerHand />
            </group>
          </group>
        </group>
      </group>

      <group
        data-align="center"
        data-justify="center"
        data-direction="column"
        data-width="auto"
        data-position="center"
        data-gap="20"
      >

        <group data-space-horizontal="30" data-width="auto">
          <text
data-weight="300"
            data-text-size="x-large"
            data-font-feature="tnum"
          >
            {formatTime(elapsed)}
          </text>
        </group>
        <separator data-horizontal="dotted" data-opacity="20"></separator>
      </group>

      <group data-gap="10">


        <group>
          <group data-direction="column" data-wrap="no">
            {laps.length === 0 ? (
              <group data-align="center" data-justify="center" data-space="15">
                <text data-opacity="30">No Laps Recorded</text>
              </group>
            ) : (
              <Popover
                bottomsheet
                bottomsheetProps={bottomsheetConfig}
                placement="top"
                // data-backdrop="20"
                data-radius="25"
                data-space="0"
              
                data-length="220"
                content={(closePopover, isBottomSheet, scrollref) => (
                  <group   data-scroll=""
                data-scrollbar="none" data-radius="25" ref={scrollref} data-max-height={isBottomSheet ? "400" : "270"}>
                    <group
                      data-direction="column"
                      data-space={isBottomSheet ? "20" : "10"}
                      data-wrap="no"
                      data-contain=""
                      data-space-bottom="0"

                      //   data-scroll=""
                    >
                      {laps.map((lap, index) => (
                        <group
                          key={lap.index}
                          data-shrink="no"
                          data-name="autoseparation"
                          data-contain=""
                          data-animation-name="appear-bottom"
                          data-fill-mode="backwards"
                          data-animation-duration={2 + index * 0.25}
                        >
                          <separator data-horizontal="" data-opacity="5" />
                          <group
                            data-gap="15"
                            data-align="center"
                            data-space="15"
                            data-contain=""
                            data-radius="15"
                            data-interactive=""
                            data-over-color="neutral"
                            data-wrap="no"
                          >
                            <text data-font-feature="tnum" data-weight="700">
                              {String(lap.index).padStart(2, "0")}
                            </text>
                            <group />
                            <text data-font-feature="tnum">
                              {formatTime(lap.time)}
                            </text>
                          </group>
                        </group>
                      ))}
                    </group>

                    <group
                      data-space={isBottomSheet ? "30" : "10"}
                      data-background="context-bottom"
                      data-shrink="no"
                      data-position="sticky"
                      data-bottom="0"
                      data-index="3"
                      data-wrap="no"
                      data-gap="10"
                    >
                      <Ripple>
                        <group
                          onClick={closePopover}
                          data-over-color="neutral"
                          data-ink-color="neutral"
                          data-contain=""
                          data-space="15"
                          data-radius={isBottomSheet ? "30" : "15"}
                          data-interactive=""
                          data-align="center"
                          data-justify="center"
                          data-cursor="pointer"
                          data-backdrop="20"
                        >
                          <text data-weight="600">Close</text>
                        </group>
                      </Ripple>
                      {/* 
                      <Ripple>
                        <group

                         onClick={handleLap} 
                          data-width="auto"
                          data-over-color="neutral"
                          data-ink-color="neutral"
                          data-contain=""
                          data-space="15"
                          data-radius="15"
                          data-interactive=""
                          data-align="center"
                          data-justify="center"
                          data-cursor="pointer"
                          data-backdrop="20"
                        >
                          <text data-weight="600">+</text>
                        </group>
                      </Ripple> */}
                    </group>
                  </group>
                )}
              >
                {/* Opener — always shows the latest lap (laps[0] since list is prepended) */}
                <group
                  data-shrink="no"
                  data-pointer-event={laps.length > 1 ? undefined : "none"}
                >
                  <Ripple>
                    <group
                      data-contain=""
                      data-gap="15"
                      data-align="center"
                      data-space="15"
                      data-space-horizontal="20"
                      //  data-contain=""
                      data-radius="30"
                      //   data-border=""

                      data-interactive=""
                      data-over-color="neutral"
                      data-cursor={laps.length > 1 ? "pointer" : undefined}
                      data-wrap="no"
                    >
                      <text  data-weight="700">
                        {String(laps[0].index).padStart(2, "0")}
                      </text>
                      {/* <separator data-vertical="" data-height="fit" /> */}
                      <group />
                      <text data-font-feature="tnum">
                        {formatTime(laps[0].time)}
                      </text>
                      {laps.length > 1 && (
                        <>
                          <separator data-vertical="" data-height="fit" />
                          <text data-opacity="40" data-font-feature="tnum">
                            +{laps.length - 1}
                          </text>
                        </>
                      )}
                    </group>
                  </Ripple>
                </group>
              </Popover>
            )}
          </group>
        </group>

        <group>
          <group data-wrap="no">
            {/* MAIN BUTTON */}
            <Ripple>
              <group
                data-ink-color="gray-shade-20"
                data-over-color="neutral"
                data-fit="1"
                data-contain=""
                data-space="15"
                data-interactive=""
                data-cursor="pointer"
                data-radius="30"
                data-align="center"
                data-direction="column"
                data-background={
                  isIdle ? "adaptive-gray" : isRunning ? "ember" : "adaptive-gray"
                }
                data-color={
                  isIdle ? "" : isRunning ? "white" : ""
                }
                onClick={
                  isIdle ? handleStart : isRunning ? handleStop : handleStart
                }
              >
                <text >
                  {isIdle ? "Start" : isRunning ? "Stop" : "Resume"}
                </text>
              </group>
            </Ripple>

            {/* SECONDARY BUTTON */}
            <group
              data-fit={!isIdle ? "2" : "0"}
              data-duration=".225"
              data-transition-prop="flex"
              data-contain=""
              data-wrap="no"
            >
              <group data-length="10"></group>

              <Ripple>
                <group
                  data-duration=".225"
                  data-transition-prop="opacity"
                  data-contain=""
                  data-space="15"
                  data-opacity={!isIdle ? undefined : "0"}
                  data-interactive=""
                  data-over-color="neutral"
                  data-cursor="pointer"
                  data-radius="30"
                  data-justify="center"
                  onClick={isRunning ? handleLap : handleReset}
                  data-background={isRunning ? "adaptive-gray" : ""}
                >
                  <text>{isRunning ? "Lap" : "Reset"}</text>
                </group>
              </Ripple>
            </group>
          </group>
        </group>


      </group>
    </group>
  );
};

export default StopWatch;
