import React, { useEffect, useState } from "react";

import MorphText from "../components/MorphText";
import { CountEasing } from "../components/Counter";
import ConfigSlider from "../components/inputs/ConfigSlider";
import ConfigSelect, { SelectOption } from "../components/inputs/ConfigSelect";
import Ripple from "../components/Ripple";
import { useSnackbar } from "../components/snackbar/SnackbarContainer";

type Preset = "words" | "temperature" | "countdown";

type Params = {
  preset: Preset;
  duration: number; // ms, length of one morph
  hold: number; // ms, pause on each settled text before the next morph
  easing: CountEasing;
};

const PRESET_TEXTS: Record<Preset, string[]> = {
  words: ["Morph", "Melt", "Transform", "Flow"],
  temperature: ["22°", "72°", "-4°", "31°"],
  countdown: ["3", "2", "1", "Go"],
};

const DEFAULTS: Params = {
  preset: "words",
  duration: 1000,
  hold: 1000,
  easing: "linear",
};

const EASINGS: SelectOption[] = [
  { value: "linear", name: "Linear", hint: "Even pace" },
  { value: "out", name: "Out", hint: "Fast, then slows" },
  { value: "in-out", name: "In-out", hint: "Slow at both ends" },
];

const PRESETS: SelectOption[] = [
  { value: "words", name: "Words", hint: "Morph, Melt, Transform" },
  { value: "temperature", name: "Temperature", hint: "22° to 72°" },
  { value: "countdown", name: "Countdown", hint: "3, 2, 1, Go" },
];

const formatSeconds = (v: number) => `${(v / 1000).toFixed(1)}s`;

const MorphTextPropsDemo: React.FC = () => {
  const { addSnackbar } = useSnackbar();
  const [params, setParams] = useState<Params>(DEFAULTS);
  // Sticky: set on the first change, cleared only by Reset
  const [hasChanged, setHasChanged] = useState(false);
  const [index, setIndex] = useState(0);
  // Bumped by onComplete each time a morph settles; 0 until the first one does
  const [settled, setSettled] = useState(0);

  const texts = PRESET_TEXTS[params.preset];

  // Holds on each settled text, then steps to the next. A new Hold restarts the wait
  useEffect(() => {
    if (!settled) return;
    const timer = window.setTimeout(() => setIndex((i) => i + 1), params.hold);
    return () => window.clearTimeout(timer);
  }, [settled, params.hold]);

  const setParam = <K extends keyof Params>(key: K, value: Params[K]) => {
    setParams((prev) => ({ ...prev, [key]: value }));
    setHasChanged(true);
  };

  const selectPreset = (preset: Preset) => {
    setParam("preset", preset);
    setIndex(0);
  };

  const resetValues = () => {
    setParams(DEFAULTS);
    setIndex(0);
    setHasChanged(false);
  };

  // Current config as MorphText props, ready to paste. The default duration is left out
  const copyConfig = async () => {
    const config = [
      `text={${JSON.stringify(texts[index % texts.length])}}`,
      ...(params.duration !== 1000 ? [`duration={${params.duration}}`] : []),
      ...(params.easing !== "linear" ? [`easing="${params.easing}"`] : []),
      `align="center"`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(config);
      addSnackbar("Morph Text config copied", 1000);
    } catch (err) {
      addSnackbar("Failed to copy", 1000);
    }
  };

  const onKeyActivate = (action: () => void) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  };

  return (
    <group data-direction="column" data-gap="30">
      <group
        data-height="300"
        data-align="center"
        data-justify="center"
        data-contain=""
      >
        <text data-wrap="no" data-text-clamp="64" data-weight="700">
          <MorphText
            text={texts[index % texts.length]}
            duration={params.duration}
            easing={params.easing}
            align="center"
            onComplete={() => setSettled((n) => n + 1)}
          />
        </text>
      </group>

      <group
        data-type="grid"
        data-grid-template="300"
        data-gap="30"
        data-row-gap="15"
        data-align="start"
      >
        <group data-direction="column" data-gap="30" data-align="start">
          <ConfigSelect
            label="Preset"
            options={PRESETS}
            value={params.preset}
            onSelect={(v) => selectPreset(v as Preset)}
          />

          <text data-wrap="wrap" data-line="1.5" data-opacity="60">
            Both texts are blurred against each other, then a threshold filter
            turns the blur back into solid shapes, so one melts into the next.
            When reduced motion is on, the text swaps instantly.
          </text>

          <group data-width="auto" data-gap="30">
            <separator data-horizontal="dotted" data-opacity="20"></separator>

            <group data-gap="10" data-width="auto" data-space-bottom="15">
              <Ripple>
                <group
                  data-contain=""
                  data-ink-color="main-deep"
                  data-space-horizontal="20"
                  data-radius="15"
                  data-align="center"
                  data-justify="center"
                  data-background="main"
                  data-color="main-text"
                  data-height="45"
                  data-width="auto"
                  data-interactive=""
                  data-cursor="pointer"
                  role="button"
                  tabIndex={0}
                  onClick={copyConfig}
                  onKeyDown={onKeyActivate(copyConfig)}
                >
                  <text data-weight="600">Copy Parameters</text>
                </group>
              </Ripple>

              {hasChanged && (
                <Ripple>
                  <group
                    data-contain=""
                    data-space-horizontal="20"
                    data-radius="15"
                    data-align="center"
                    data-justify="center"
                    data-background="adaptive-gray"
                    data-height="45"
                    data-width="auto"
                    data-interactive=""
                    data-cursor="pointer"
                    data-animation-name="appear-bottom"
                    data-fill-mode="backwards"
                    role="button"
                    tabIndex={0}
                    onClick={resetValues}
                    onKeyDown={onKeyActivate(resetValues)}
                  >
                    <text data-weight="600">Reset</text>
                  </group>
                </Ripple>
              )}
            </group>
          </group>
        </group>

        <group data-direction="column" data-gap="15">
          <ConfigSlider
            label="Duration"
            start={300}
            end={3000}
            step={100}
            value={params.duration}
            onValueChange={(v) => setParam("duration", v)}
            format={formatSeconds}
          />
          <ConfigSlider
            label="Hold"
            start={0}
            end={3000}
            step={100}
            value={params.hold}
            onValueChange={(v) => setParam("hold", v)}
            format={formatSeconds}
          />
        </group>

        <group data-direction="column" data-gap="15">
          <ConfigSelect
            label="Easing"
            options={EASINGS}
            value={params.easing}
            onSelect={(v) => setParam("easing", v as CountEasing)}
          />
        </group>
      </group>
    </group>
  );
};

export default MorphTextPropsDemo;
