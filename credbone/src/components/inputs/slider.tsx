import React, { useState, useRef, useEffect } from "react";
import { isIOS } from "react-device-detect";
import { useIosRangeDrag } from "./useIosRangeDrag";

interface SliderProps {
  start: number;
  end: number;
  step?: number;
  value: number;
  onValueChange: (value: number) => void;
  handlerWidth?: number;
  edgeGap?: number;
  unit?: string;
  label?: string; // Replaces the value and unit on the handle
  showValueOnDrag?: boolean; // With a label, shows the value and unit while dragging
  handlerProps?: React.HTMLAttributes<HTMLDivElement> & { [key: string]: any };
  trackLeftProps?: React.HTMLAttributes<HTMLDivElement> & { [key: string]: any };
  trackRightProps?: React.HTMLAttributes<HTMLDivElement> & { [key: string]: any };
  fillProps?: React.HTMLAttributes<HTMLDivElement> & { [key: string]: any }; // Optional fill from the start edge to the value (width = value %); rendered only when passed
  showvalue?: boolean;
  disabled?: boolean; // Turns the input off; the look is up to the caller

  onDragStart?: () => void;
  onDragEnd?: () => void;

}




const CustomSlider: React.FC<SliderProps> = ({
  start,
  end,
  step,
  value,
  onValueChange,
  handlerWidth = 70,
  edgeGap = 0,
  unit,
  label,
  showValueOnDrag = false,
  handlerProps,
  trackLeftProps,
  trackRightProps,
  fillProps,
  showvalue = true,
  disabled,

  onDragStart,
  onDragEnd,
  
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

useEffect(() => {
  const input = inputRef.current;
  if (!input) return;


  const handleDragStart = () => {
  setIsDragging(true);
  onDragStart?.();
};
const handleDragEnd = () => {
  setIsDragging(false);
  onDragEnd?.();
};



  input.addEventListener("mousedown", handleDragStart);
  input.addEventListener("touchstart", handleDragStart);
  input.addEventListener("mouseup", handleDragEnd);
  input.addEventListener("touchend", handleDragEnd);

  return () => {
    input.removeEventListener("mousedown", handleDragStart);
    input.removeEventListener("touchstart", handleDragStart);
    input.removeEventListener("mouseup", handleDragEnd);
    input.removeEventListener("touchend", handleDragEnd);
  };
}, []);

  // iOS only: the hook owns all touch on the slider (the input's pointer
  // events are off there), so swipes and taps work anywhere on it
  const rootRef = useRef<HTMLElement>(null);
  useIosRangeDrag(rootRef, inputRef, {
    start,
    end,
    step,
    value,
    thumbWidth: handlerWidth,
    disabled,
    onValueChange,
    onDragStart: () => {
      setIsDragging(true);
      onDragStart?.();
    },
    onDragEnd: () => {
      setIsDragging(false);
      onDragEnd?.();
    },
  });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = Number(event.target.value);
    onValueChange(newValue);
  };

  const percentage = ((value - start) / (end - start)) * 100;

  // edgeGap can be negative — use Math.abs only for the sign-safe half
  const halfGap = edgeGap / 2;

  const showLabel = label !== undefined && !(showValueOnDrag && isDragging);

  // With a fill, the input is widened by one thumb (half on each side) so the
  // thumb center lands exactly on the fill edge (value %), and the handle is
  // centered there too. Without a fill, the handle travels edge to edge.
  const hasFill = !!fillProps;
  const handleLeft = hasFill
    ? `calc(${percentage}% - ${handlerWidth / 2}px)`
    : `calc(${percentage}% - ${handlerWidth * (percentage / 100)}px)`;
  const inputStyle = {
    "--range-slider-thumb-width": `${handlerWidth}px`,
    ...(hasFill && {
      width: `calc(100% + ${handlerWidth}px)`,
      left: `${-handlerWidth / 2}px`,
    }),
  } as React.CSSProperties;


  


  return (
    <group
      ref={rootRef}
      data-touch-action={isIOS ? "pan-y" : undefined}
      data-name="range-slider"
      data-wrap="no"
      data-contain=""
      data-direction="column"
      data-justify="center"
    >
      <input
        ref={inputRef}
        type="range"
        min={start}
        max={end}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        aria-valuetext={label}
        data-pointer-event={isIOS ? "none" : undefined}
        data-height="fit"
        step={step}
        style={inputStyle}
      />

      <group
        data-position="absolute"
        data-pointer-event="none"
        data-height="fit"
        data-contain=""
        data-top="0"
       
        style={{
          width: `calc(100% - ${edgeGap}px)`,
          left: `${halfGap}px`,
        }}
      >
        <group
          data-max-length="auto"
          data-shrink="no"
          data-contain=""
          data-align="center"
          style={{
            width: `calc(100% + ${edgeGap}px)`,
            left: `${-halfGap}px`,
          }}
        >
          {fillProps && (
            <group
              data-position="absolute"
              data-left="0"
              data-duration={isDragging ? undefined : "2.25"}
              data-transition-prop="width"
              style={{ width: `${percentage}%` }}
              {...fillProps}
            >
              {/* <group data-position="absolute"  data-opacity="20" data-space="10" data-height="fit" data-right="0" data-top="0" data-width="auto">

                <group data-length="3" data-height="fit" data-background="text" data-radius="10">

                </group>

              </group> */}
            </group>
          )}
          <group
            data-duration={isDragging ? undefined : "2.25"}
            data-transition-prop="position"
            data-length={handlerWidth}
            style={{ left: handleLeft }}
             data-align="center"
          >
            <group
              data-background="text"
              data-name="range-slider-track-left"
              data-height="2"
              data-min-length="700"
              data-position="absolute"
           //   data-margin-right="5"
              {...trackLeftProps}
            />
            <group
              data-background="text"
              data-height="2"
              data-name="range-slider-track-right"
              data-min-length="700"
              data-position="absolute"
              data-margin-left="5"
              {...trackRightProps}
            />
          </group>
        </group>
      </group>

      <group
      data-pointer-event="none"
        data-duration={isDragging ? undefined : "2.25"}
        data-transition-prop="position"
        data-name="range-slider-handle"
        data-background="text"
        data-color="main-background"
        data-height="36"
        data-length={handlerWidth}
        data-align="center"
        data-justify="center"
        data-gap="5"
        data-radius="40"
        style={{ left: handleLeft }}
        {...handlerProps}
      >
        <text data-weight={showLabel ? undefined : "700"}>
          {showLabel ? (
            label
          ) : (
            <>
              {showvalue ? value : ""}
              {unit || ""}
            </>
          )}
        </text>
      </group>
    </group>
  );
};

export default CustomSlider;