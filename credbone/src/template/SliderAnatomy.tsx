import React, { useState } from "react";
import CustomSlider from "../components/inputs/slider";
import ConfigSlider from "../components/inputs/ConfigSlider";
import ConfigSelect, { SelectOption } from "../components/inputs/ConfigSelect";
import ConfigToggle from "../components/inputs/ConfigToggle";
import Ripple from "../components/Ripple";

type SliderStyle = "default" | "primary" | "outlined" | "filled";

const STYLES: SelectOption[] = [
  { value: "default", name: "Default" },
  { value: "primary", name: "Primary" },
  { value: "outlined", name: "Outlined", separator: true },
  { value: "filled", name: "Filled" },
];

const STEPS: SelectOption[] = [
  { value: "1", name: "1" },
  { value: "5", name: "5" },
  { value: "10", name: "10" },
  { value: "25", name: "25" },
];

const UNITS: SelectOption[] = [
  { value: "", name: "None" },
  { value: "°", name: "°" },
  { value: "%", name: "%" },
  { value: "px", name: "px" },
];

const START = 0;
const END = 100;

const DEFAULTS = {
  value: 50,
  handlerWidth: 60,
  edgeGap: 0,
  step: "1",
  unit: "",
  showValue: true,
  useLabel: false,
  sliderStyle: "default" as SliderStyle,
};

// Anatomy of the range slider: a live slider in a preview card, measurement lines under it that
// follow the handle (edge gap, handle width, the two auto tracks), and a config grid driving its props
const SliderAnatomy: React.FC = () => {
  const [value, setValue] = useState(DEFAULTS.value);
  const [handlerWidth, setHandlerWidth] = useState(DEFAULTS.handlerWidth);
  const [edgeGap, setEdgeGap] = useState(DEFAULTS.edgeGap);
  const [step, setStep] = useState(DEFAULTS.step);
  const [unit, setUnit] = useState(DEFAULTS.unit);
  const [showValue, setShowValue] = useState(DEFAULTS.showValue);
  const [useLabel, setUseLabel] = useState(DEFAULTS.useLabel);
  const [sliderStyle, setSliderStyle] = useState<SliderStyle>(DEFAULTS.sliderStyle);

  // Reset turns on with the first config change and stays on until pressed;
  // dragging the preview slider doesn't count
  const [touched, setTouched] = useState(false);
  const touch =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setTouched(true);
    };

  const resetConfig = () => {
    setTouched(false);
    setValue(DEFAULTS.value);
    setHandlerWidth(DEFAULTS.handlerWidth);
    setEdgeGap(DEFAULTS.edgeGap);
    setStep(DEFAULTS.step);
    setUnit(DEFAULTS.unit);
    setShowValue(DEFAULTS.showValue);
    setUseLabel(DEFAULTS.useLabel);
    setSliderStyle(DEFAULTS.sliderStyle);
  };

  const onKeyActivate = (action: () => void) => (event: React.KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      action();
    }
  };

  // The slider takes the surrounding text color
  const ink = "text";
  const inkText = "main-background";

  const styleProps = {
    default: {
      handlerProps: { "data-background": ink, "data-color": inkText },
      trackLeftProps: { "data-background": ink },
      trackRightProps: { "data-background": ink },
    },
    primary: {
      handlerProps: { "data-background": "main", "data-color": "main-text" },
      trackLeftProps: { "data-background": "main" },
      trackRightProps: { "data-background": ink, "data-opacity": "20" },
    },
    outlined: {
      handlerProps: {
        "data-background": "none",
        "data-color": ink,
        "data-border": "inset-2",
      },
      trackLeftProps: { "data-background": ink },
      trackRightProps: { "data-background": ink, "data-opacity": "20" },
    },
    filled: {
      handlerProps: {
        "data-background": "none",
        "data-color": "text",
        "data-height": "40",
      },
      trackLeftProps: { "data-background": "none" },
      trackRightProps: { "data-background": "none" },
      fillProps: {
        "data-background": "neutral-light",
        "data-height": "40",
        "data-radius": "12",
        "data-opacity": "80",
        "data-react": "background",
        "data-over-color": "neutral-10",
      },
    },
  }[sliderStyle];

  // Same position formulas as CustomSlider: with a fill the handle is centered on the fill edge,
  // without one it travels edge to edge. The measurement lines reuse them to follow the handle
  const fraction = (value - START) / (END - START);
  const hasFill = sliderStyle === "filled";
  // Filled works like ConfigSlider: a fixed 60px invisible handle (the hit area), with the label
  // and value drawn over the bar instead of on the handle. Until the slider itself is reworked
  const width = hasFill ? DEFAULTS.handlerWidth : handlerWidth;
  const handleLeft = hasFill
    ? `calc(${fraction * 100}% - ${width / 2}px)`
    : `calc(${fraction * 100}% - ${width * fraction}px)`;
  // Filled has no tracks to trim, so its edge gap is off (0); the setting comes back with the other styles
  const gap = hasFill ? 0 : edgeGap;

  const halfGap = gap / 2;

  const slider = (
    <CustomSlider
      start={START}
      end={END}
      step={Number(step)}
      value={value}
      onValueChange={setValue}
      handlerWidth={width}
      edgeGap={gap}
      unit={unit}
      showvalue={showValue}
      label={hasFill ? "" : useLabel ? "Level" : undefined}
      showValueOnDrag={!hasFill && useLabel}
      {...styleProps}
    />
  );

  const tick = (side?: "left" | "right") => (
    <separator
      data-vertical=""
      data-height="15"
      data-opacity="100"
      data-position={side ? "absolute" : undefined}
      data-left={side === "left" ? "0" : undefined}
      data-right={side === "right" ? "0" : undefined}
    ></separator>
  );

  return (
    <group data-direction="column" data-gap="30" >
      <group data-space-vertical="30">
        <separator data-horizontal="dotted" data-opacity="20"></separator>
      </group>

      <group data-direction="column" data-gap="15" data-space-horizontal="30">
        <text data-weight="700" data-text-size="large" data-font-type="hero">
          Anatomy
        </text>
        <text data-wrap="wrap" data-line="1.5" data-max-length="400">
          A handle riding over two tracks, with an optional fill and edge gap.
          The lines under the preview follow the handle as you drag it.
        </text>
      </group>
<group></group>
      <group
      
        data-radius="40"
        data-space="30"
        data-direction="column"
        data-elevation="2"
        data-index="2"
      >
        <group data-space-vertical="30" data-justify="center">
          <group data-max-length="400" data-direction="column" data-gap="30">
            <group data-height="75">

            </group>
            {hasFill ? (
              // Framed like ConfigSlider (bordered bar, inset fill), without its ticks
              <group
                data-space="3"
                data-radius="15"
                data-border=""
                data-contain=""
                data-background="fg-secondary"
              >
                <group
                  data-radius="12"
                  data-contain=""
                  data-interactive=""
                  data-over-color="none"
                >
                  {slider}
                </group>

                {/* Label and value over the bar, as in ConfigSlider */}
                <group
                  data-position="absolute"
                  data-pointer-event="none"
                  data-height="fit"
                  data-width="fit"
                  data-left="0"
                  data-top="0"
                  data-align="center"
                  data-wrap="no"
                  data-gap="10"
                  data-space-horizontal="15"
                >
                  <group data-space="3">
                    <text data-ellipsis="">Level</text>
                    <text data-position="right">
                      {showValue ? value : ""}
                      {unit}
                    </text>
                  </group>
                </group>
              </group>
            ) : (
              slider
            )}

            <group
              data-direction="column"
              data-gap="10"
              data-font-feature="tnum"
           //   data-color="ember"

             

              // The filled frame insets the slider by 3px, so the lines match it
              data-space={hasFill ? "3" : undefined}
            >
              {/* Lines: edge gap at both ends, the auto tracks (clipped by the gap like the real ones),
                  and the handle width, which moves with the handle */}
              <group data-height="15">
                {tick("left")}
                {tick("right")}

                <group
                  data-position="absolute"
                  data-left="0"
                  data-length={halfGap}
                  data-height="fit"
                  data-align="center"
                  data-wrap="no"
                >
                  <separator data-horizontal="" data-opacity="100"></separator>
                  {tick()}
                </group>
                <group
                  data-position="absolute"
                  data-right="0"
                  data-length={halfGap}
                  data-height="fit"
                  data-align="center"
                  data-wrap="no"
                  // At gap 0 this group is 0 wide: end-aligned, the tick overflows inward onto the edge tick
                  data-justify="end"
                >
                  {tick()}
                  <separator data-horizontal="" data-opacity="100"></separator>
                </group>

                <group
                  data-position="absolute"
                  data-top="0"
                  data-height="fit"
                  data-contain=""
                  style={{ left: halfGap, width: `calc(100% - ${gap}px)` }}
                >
                  <group
                    data-position="absolute"
                    data-top="0"
                    data-height="fit"
                    data-max-length="auto"
                    style={{ left: -halfGap, width: `calc(100% + ${gap}px)` }}
                  >
                    <group
                      data-position="absolute"
                      data-top="0"
                      data-height="fit"
                      data-align="center"
                      data-length={width}
                      style={{ left: handleLeft }}
                    >
                      <group
                        data-position="absolute"
                        data-right="100%"
                        data-min-length="700"
                        data-opacity="40"
                      >
                        <separator data-horizontal="dotted" data-opacity="100"></separator>
                      </group>
                      <group
                        data-position="absolute"
                        data-left="100%"
                        data-min-length="700"
                        data-opacity="40"
                      >
                        <separator data-horizontal="dotted" data-opacity="100"></separator>
                      </group>
                    </group>
                  </group>
                </group>

                <group
                  data-position="absolute"
                  data-top="0"
                  data-height="fit"
                  data-align="center"
                  data-wrap="no"
                  data-length={width}
                  style={{ left: handleLeft }}
                >
                  {tick()}
                  <separator data-horizontal="" data-opacity="100"></separator>
                  {tick()}
                </group>
              </group>

              {/* Labels: the handle width under the handle, and Auto centered under each dotted track.
                  Each span runs between the same edges as its track (gap end to handle edge), so a
                  short track clips its label to an ellipsis and a closed one hides it */}
              <group data-height="20">
                <group
                  data-position="absolute"
                  data-top="0"
                  data-height="fit"
                  data-width="auto"
                  data-align="center"
                  data-justify="center"
                  data-contain=""
                  data-opacity="30"
                  style={{ left: halfGap, right: `calc(100% - ${handleLeft})` }}
                >
                  <text data-ellipsis="">Auto</text>
                </group>

                <group
                  data-position="absolute"
                  data-top="0"
                  data-height="fit"
                  data-align="center"
                  data-justify="center"
                  data-wrap="no"
                  data-length={width}
                  style={{ left: handleLeft }}
                >
                  <text>{width}</text>
                </group>

                <group
                  data-position="absolute"
                  data-top="0"
                  data-height="fit"
                  data-width="auto"
                  data-align="center"
                  data-justify="center"
                  data-contain=""
                  data-opacity="30"
                  style={{ left: `calc(${handleLeft} + ${width}px)`, right: halfGap }}
                >
                  <text data-ellipsis="">Auto</text>
                </group>
              </group>

              {/* One level below: half the edge gap at each end */}
              <group data-height="20">
                <group
                  data-position="absolute"
                  data-left="0"
                  data-length={halfGap}
                  data-height="fit"
                  data-align="center"
                  data-justify="center"
                >
                  <text>{halfGap}</text>
                </group>
                <group
                  data-position="absolute"
                  data-right="0"
                  data-length={halfGap}
                  data-height="fit"
                  data-align="center"
                  data-justify="center"
                >
                  <text>{halfGap}</text>
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
<group></group>
      <group
        data-type="grid"
        data-grid-template="300"
        data-gap="30"
        data-row-gap="15"
        data-align="start"
      >
        <group data-direction="column" data-gap="30" data-align="start">
          <ConfigSelect
            label="Style"
            options={STYLES}
            value={sliderStyle}
            onSelect={touch((v: string) => setSliderStyle(v as SliderStyle))}
          />

          <text data-wrap="wrap" data-line="1.5" data-opacity="60">
            The handle's width is also its hit area. The tracks fill the rest,
            and the edge gap trims them at both ends.
          </text>

          {touched && (
          <group data-width="auto" data-gap="30">
            <separator data-horizontal="dotted" data-opacity="20"></separator>

            <group data-width="auto" data-gap="10" data-space-bottom="15">
              <Ripple>
                <group
                  data-contain=""
                  data-space-vertical="15"
                  data-space-horizontal="20"
                  data-radius="15"
                  data-align="center"
                  data-justify="center"
                  data-background="adaptive-gray"
                  data-width="auto"
                  data-interactive=""
                  data-cursor="pointer"
                  data-animation-name="appear-bottom"
                  data-fill-mode="backwards"
                  role="button"
                  tabIndex={0}
                  onClick={resetConfig}
                  onKeyDown={onKeyActivate(resetConfig)}
                >
                  <text>Reset</text>
                </group>
              </Ripple>
            </group>
          </group>
          )}
        </group>

        <group data-direction="column" data-gap="15">
          <ConfigSlider
            label="Handle Width"
            start={40}
            end={120}
            step={10}
            value={width}
            onValueChange={touch(setHandlerWidth)}
            disabled={hasFill}
          />
          <ConfigSlider
            label="Edge Gap"
            start={0}
            end={40}
            step={5}
            // Per side, like the measurement; the edgeGap prop takes the total of both ends
            value={halfGap}
            onValueChange={touch((v: number) => setEdgeGap(v * 2))}
            disabled={hasFill}
          />
          <ConfigSelect
            label="Step"
            options={STEPS}
            value={step}
            onSelect={touch(setStep)}
          />
        </group>

        <group data-direction="column" data-gap="15">
          <ConfigSelect
            label="Unit"
            options={UNITS}
            value={unit}
            onSelect={touch(setUnit)}
          />
          <ConfigToggle
            label="Show Value"
            checked={showValue}
            onChange={touch(setShowValue)}
          />
          <ConfigToggle
            label="Label"
            hint="Value while dragging"
            checked={useLabel}
            onChange={touch(setUseLabel)}
            disabled={hasFill}
          />
        </group>
      </group>
    </group>
  );
};

export default SliderAnatomy;
