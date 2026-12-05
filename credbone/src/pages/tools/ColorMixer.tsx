import React, { useEffect, useRef, useState } from "react";
import Tooltip from "../../components/tooltip";
import { HexColorInput, HexColorPicker } from "react-colorful";
import Popover from "../../components/popover";
import { SheetCloseButton } from "./PathBuilder/Panel";

import Ripple from "../../components/Ripple";
// Link2 is for the commented-out Share Link menu item; re-add it if that comes back
// Share is for the commented-out native Share menu item
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { ArrowDown, Braces, Copy, Link2, Link2Icon, Plus, Share } from "lucide-react";
import ConfigSlider from "../../components/inputs/ConfigSlider";
import ConfigSelect, {
  SelectOption,
} from "../../components/inputs/ConfigSelect";
import ConfigSwap from "../../components/inputs/ConfigSwap";
import { useSnackbar } from "../../components/snackbar/SnackbarContainer";
import { isMobile } from "react-device-detect";
import MenuItem from "../../components/MenuItem";
import TiltedCard from "../../components/TiltedCard";
import { IconLink, IconReset } from "../../components/icon/credIcons";

type InterpolationMethod = "rgb" | "lrgb" | "lab" | "oklch" | "via";
type DisplayMode = "gradient" | "steps";
type HueDirection = "shorter" | "longer";

const METHODS: SelectOption[] = [
  { value: "rgb", name: "RGB", hint: "Direct blend" },
  { value: "lrgb", name: "LRGB", hint: "Brighter midtones" },
  { value: "lab", name: "LAB", hint: "Even, perceptual" },
  { value: "oklch", name: "OKLCH", hint: "Vivid, around the hue wheel" },
  { value: "via", name: "VIA", hint: "Through gray" },
];

type ViaColor = "gray" | "white" | "black";

const VIA_COLORS: SelectOption[] = [
  { value: "gray", name: "Gray", hint: "Muted" },
  { value: "white", name: "White", hint: "Pastel" },
  { value: "black", name: "Black", hint: "Deep" },
];

const VIA_HEX: Record<ViaColor, string> = {
  gray: "#808080",
  white: "#ffffff",
  black: "#000000",
};

const HUE_DIRECTIONS: SelectOption[] = [
  { value: "shorter", name: "Shorter" },
  { value: "longer", name: "Longer" },
];

const DISPLAY_MODES: SelectOption[] = [
  { value: "steps", name: "Steps" },
  { value: "gradient", name: "Gradient" },
];

const defaultColors = ["#401cce", "#ffbb00"];
const defaultSteps = 8;
const defaultMethod: InterpolationMethod = "oklch";
const defaultDisplayMode = "steps";
const defaultGamma = 1.0;
const defaultHue: HueDirection = "shorter";
const defaultContrast = 100;
const defaultVia: ViaColor = "gray";

const ColorMixer: React.FC = () => {
  const { addSnackbar } = useSnackbar();
  const isPickerOpenRef = useRef(false);

  // Helper function to validate hex color
  const isValidHexColor = (color: string): boolean => {
    return /^#?([a-f\d]{6})$/i.test(color);
  };

  // Helper function to normalize short hex to full 6-digit hex
  const normalizeHex = (color: string): string => {
    const hex = color.replace("#", "");
    if (hex.length === 3) {
      return (
        "#" +
        hex
          .split("")
          .map((c) => c + c)
          .join("")
      );
    }
    return "#" + hex;
  };

  // Helper function to parse URL parameters
  const parseUrlParams = () => {
    const params = new URLSearchParams(window.location.search);

    const colorsParam = params.get("colors");
    const stepsParam = params.get("steps");
    const methodParam = params.get("method");
    const displayModeParam = params.get("mode");
    const gammaParam = params.get("gamma");
    const hueParam = params.get("hue");
    const contrastParam = params.get("contrast");
    const viaParam = params.get("via");

    // Validate colors - if any are invalid, return null for all
    let colors: string[] | null = null;
    if (colorsParam) {
      const colorArray = colorsParam
        .split(",")
        .map((c) => (c.startsWith("#") ? c : `#${c}`));
      const allValid = colorArray.every((c) => isValidHexColor(c));
      if (allValid && colorArray.length >= 2 && colorArray.length <= 5) {
        colors = colorArray;
      }
    }

    // Clamp steps between 3 and 12
    let steps: number | null = null;
    if (stepsParam) {
      const parsed = parseInt(stepsParam, 10);
      if (!isNaN(parsed)) {
        steps = Math.max(3, Math.min(12, parsed));
      }
    }

    // Validate method
    const validMethods: InterpolationMethod[] = [
      "rgb",
      "lrgb",
      "lab",
      "oklch",
      "via",
    ];
    const method = validMethods.includes(methodParam as InterpolationMethod)
      ? (methodParam as InterpolationMethod)
      : null;

    // Validate display mode
    const validModes: DisplayMode[] = ["gradient", "steps"];
    const displayMode = validModes.includes(displayModeParam as DisplayMode)
      ? (displayModeParam as DisplayMode)
      : null;

    // Clamp gamma between 0.5 and 2.5
    let gamma: number | null = null;
    if (gammaParam) {
      const parsed = parseFloat(gammaParam);
      if (!isNaN(parsed)) {
        gamma = Math.max(0.5, Math.min(2.5, parsed));
      }
    }

    // Validate hue direction
    const hue: HueDirection | null =
      hueParam === "shorter" || hueParam === "longer" ? hueParam : null;

    // Clamp contrast between 50 and 150
    let contrast: number | null = null;
    if (contrastParam) {
      const parsed = parseInt(contrastParam, 10);
      if (!isNaN(parsed)) contrast = Math.max(50, Math.min(150, parsed));
    }

    const via: ViaColor | null =
      viaParam === "gray" || viaParam === "white" || viaParam === "black"
        ? viaParam
        : null;

    return {
      colors,
      steps,
      method,
      displayMode,
      gamma,
      hue,
      contrast,
      via,
    };
  };

  // Initialize state from URL params or defaults
  const initializeState = () => {
    const urlParams = parseUrlParams();
    const colors = urlParams.colors || defaultColors;
    return {
      colors,
      // Never fewer steps than colors, or some picked colors drop out of the mix
      steps: Math.max(urlParams.steps || defaultSteps, colors.length),
      method: urlParams.method || defaultMethod,
      displayMode: urlParams.displayMode || defaultDisplayMode,
      gamma: urlParams.gamma || defaultGamma,
      hue: urlParams.hue || defaultHue,
      contrast: urlParams.contrast || defaultContrast,
      via: urlParams.via || defaultVia,
    };
  };

  const initialState = initializeState();
  const [colors, setColors] = useState<string[]>(initialState.colors);

  const colorsRef = useRef<string[]>(colors);

  const [steps, setSteps] = useState(initialState.steps);
  const [method, setMethod] = useState<InterpolationMethod>(
    initialState.method,
  );
  const [displayMode, setDisplayMode] = useState<DisplayMode>(
    initialState.displayMode,
  );
  const [gamma, setGamma] = useState(initialState.gamma);
  const [hue, setHue] = useState<HueDirection>(initialState.hue);
  const [contrast, setContrast] = useState(initialState.contrast);
  const [via, setVia] = useState<ViaColor>(initialState.via);

  // Step Count intro (see the effect below): it starts at the slider's minimum,
  // or at the real value when there's nothing to count or motion is reduced
  const [introStart] = useState(() => {
    const min = Math.max(3, initialState.colors.length);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    return !reduced && initialState.steps > min ? min : null;
  });

  // Temporary state for slider dragging (doesn't trigger URL updates).
  // Starts at the intro's minimum from the very first render, so the strip
  // doesn't paint at full width and then shrink before counting up
  const [tempSteps, setTempSteps] = useState(introStart ?? initialState.steps);
  const [tempGamma, setTempGamma] = useState(initialState.gamma);
  const [tempContrast, setTempContrast] = useState(initialState.contrast);

  // Manual URL update function
  const updateURL = () => {
    const params = new URLSearchParams();

    // Only add non-default values to keep URL clean
    const colorsString = colorsRef.current
      .map((c) => c.replace("#", ""))
      .join(",");
    if (JSON.stringify(colorsRef.current) !== JSON.stringify(defaultColors)) {
      params.set("colors", colorsString);
    }

    if (steps !== defaultSteps) {
      params.set("steps", steps.toString());
    }

    if (method !== defaultMethod) {
      params.set("method", method);
    }

    if (displayMode !== defaultDisplayMode) {
      params.set("mode", displayMode);
    }

    if (gamma !== defaultGamma) {
      params.set("gamma", gamma.toFixed(1));
    }

    if (hue !== defaultHue) {
      params.set("hue", hue);
    }

    if (contrast !== defaultContrast) {
      params.set("contrast", contrast.toString());
    }

    if (via !== defaultVia) {
      params.set("via", via);
    }

    const newUrl = params.toString()
      ? `${window.location.pathname}?${params.toString()}`
      : window.location.pathname;

    window.history.replaceState({}, "", newUrl);
  };

  useEffect(() => {
    colorsRef.current = colors;
  }, [colors]);

  // Update URL whenever non-color state changes
  useEffect(() => {
    updateURL();
  }, [steps, method, displayMode, gamma, hue, contrast, via]);

  const hexToRgb = (hex: string): [number, number, number] => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? [
          parseInt(result[1], 16),
          parseInt(result[2], 16),
          parseInt(result[3], 16),
        ]
      : [0, 0, 0];
  };

  const rgbToHex = (r: number, g: number, b: number): string => {
    return (
      "#" +
      [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, "0")).join("")
    );
  };

  const applyGamma = (value: number, gamma: number): number => {
    return Math.pow(value, gamma);
  };

  const srgbToLinear = (c: number): number => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };

  const linearToSrgb = (c: number): number => {
    const v = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
    return v * 255;
  };

  const rgbToLab = (
    r: number,
    g: number,
    b: number,
  ): [number, number, number] => {
    let rLinear = srgbToLinear(r);
    let gLinear = srgbToLinear(g);
    let bLinear = srgbToLinear(b);

    let x = rLinear * 0.4124564 + gLinear * 0.3575761 + bLinear * 0.1804375;
    let y = rLinear * 0.2126729 + gLinear * 0.7151522 + bLinear * 0.072175;
    let z = rLinear * 0.0193339 + gLinear * 0.119192 + bLinear * 0.9503041;

    x = x / 0.95047;
    y = y / 1.0;
    z = z / 1.08883;

    const f = (t: number) =>
      t > 0.008856 ? Math.pow(t, 1 / 3) : 7.787 * t + 16 / 116;

    const fx = f(x);
    const fy = f(y);
    const fz = f(z);

    const L = 116 * fy - 16;
    const a = 500 * (fx - fy);
    const bVal = 200 * (fy - fz);

    return [L, a, bVal];
  };

  const labToRgb = (
    L: number,
    a: number,
    b: number,
  ): [number, number, number] => {
    const fy = (L + 16) / 116;
    const fx = a / 500 + fy;
    const fz = fy - b / 200;

    const finv = (t: number) =>
      t > 0.206897 ? Math.pow(t, 3) : (t - 16 / 116) / 7.787;

    let x = finv(fx) * 0.95047;
    let y = finv(fy) * 1.0;
    let z = finv(fz) * 1.08883;

    let rLinear = x * 3.2404542 + y * -1.5371385 + z * -0.4985314;
    let gLinear = x * -0.969266 + y * 1.8760108 + z * 0.041556;
    let bLinear = x * 0.0556434 + y * -0.2040259 + z * 1.0572252;

    const rSrgb = linearToSrgb(rLinear);
    const gSrgb = linearToSrgb(gLinear);
    const bSrgb = linearToSrgb(bLinear);

    return [
      Math.max(0, Math.min(255, rSrgb)),
      Math.max(0, Math.min(255, gSrgb)),
      Math.max(0, Math.min(255, bSrgb)),
    ];
  };

  const interpolateRgb = (c1: string, c2: string, steps: number): string[] => {
    const [r1, g1, b1] = hexToRgb(c1);
    const [r2, g2, b2] = hexToRgb(c2);
    const colors: string[] = [];

    for (let i = 0; i < steps; i++) {
      const t = applyGamma(i / (steps - 1), tempGamma);
      const r = r1 + (r2 - r1) * t;
      const g = g1 + (g2 - g1) * t;
      const b = b1 + (b2 - b1) * t;
      colors.push(rgbToHex(r, g, b));
    }

    return colors;
  };

  const interpolateLrgb = (c1: string, c2: string, steps: number): string[] => {
    const [r1, g1, b1] = hexToRgb(c1);
    const [r2, g2, b2] = hexToRgb(c2);

    const lr1 = srgbToLinear(r1);
    const lg1 = srgbToLinear(g1);
    const lb1 = srgbToLinear(b1);

    const lr2 = srgbToLinear(r2);
    const lg2 = srgbToLinear(g2);
    const lb2 = srgbToLinear(b2);

    const colors: string[] = [];

    for (let i = 0; i < steps; i++) {
      const t = applyGamma(i / (steps - 1), tempGamma);
      const lr = lr1 + (lr2 - lr1) * t;
      const lg = lg1 + (lg2 - lg1) * t;
      const lb = lb1 + (lb2 - lb1) * t;

      const r = linearToSrgb(lr);
      const g = linearToSrgb(lg);
      const b = linearToSrgb(lb);

      colors.push(rgbToHex(r, g, b));
    }

    return colors;
  };

  const interpolateLab = (c1: string, c2: string, steps: number): string[] => {
    const [r1, g1, b1] = hexToRgb(c1);
    const [r2, g2, b2] = hexToRgb(c2);

    const [L1, a1, b1Lab] = rgbToLab(r1, g1, b1);
    const [L2, a2, b2Lab] = rgbToLab(r2, g2, b2);

    const colors: string[] = [];

    for (let i = 0; i < steps; i++) {
      const t = applyGamma(i / (steps - 1), tempGamma);
      const L = L1 + (L2 - L1) * t;
      const a = a1 + (a2 - a1) * t;
      const bLab = b1Lab + (b2Lab - b1Lab) * t;

      const [r, g, b] = labToRgb(L, a, bLab);
      colors.push(rgbToHex(r, g, b));
    }

    return colors;
  };

  // OKLab / OKLCH (Björn Ottosson's matrices), from and to 0–255 sRGB
  const rgbToOklch = (
    r: number,
    g: number,
    b: number,
  ): [number, number, number] => {
    const lr = srgbToLinear(r);
    const lg = srgbToLinear(g);
    const lb = srgbToLinear(b);

    const l = Math.cbrt(
      0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb,
    );
    const m = Math.cbrt(
      0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb,
    );
    const s = Math.cbrt(
      0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb,
    );

    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const bOk = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

    const C = Math.hypot(a, bOk);
    let h = (Math.atan2(bOk, a) * 180) / Math.PI;
    if (h < 0) h += 360;

    return [L, C, h];
  };

  // Linear sRGB (unclamped, so callers can tell when a color is out of gamut)
  const oklchToLinearRgb = (
    L: number,
    C: number,
    h: number,
  ): [number, number, number] => {
    const hr = (h * Math.PI) / 180;
    const a = C * Math.cos(hr);
    const b = C * Math.sin(hr);

    const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
    const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
    const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);

    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
  };

  // Out-of-gamut colors lose chroma (binary search) instead of being clipped,
  // so lightness and hue stay where the blend put them
  const oklchToHex = (L: number, C: number, h: number): string => {
    const inGamut = (rgb: number[]) =>
      rgb.every((v) => v >= -0.0001 && v <= 1.0001);

    let rgb = oklchToLinearRgb(L, C, h);
    if (!inGamut(rgb)) {
      let low = 0;
      let high = C;
      for (let i = 0; i < 16; i++) {
        const mid = (low + high) / 2;
        if (inGamut(oklchToLinearRgb(L, mid, h))) low = mid;
        else high = mid;
      }
      rgb = oklchToLinearRgb(L, low, h);
    }

    const [r, g, b] = rgb.map((v) =>
      Math.max(0, Math.min(255, linearToSrgb(Math.max(0, Math.min(1, v))))),
    );
    return rgbToHex(r, g, b);
  };

  const interpolateOklch = (
    c1: string,
    c2: string,
    steps: number,
  ): string[] => {
    const [L1, C1, h1Raw] = rgbToOklch(...hexToRgb(c1));
    const [L2, C2, h2Raw] = rgbToOklch(...hexToRgb(c2));

    // Grays have no real hue: borrow the other color's so the blend doesn't swing
    const gray = 0.0005;
    const h1 = C1 < gray ? h2Raw : h1Raw;
    const h2 = C2 < gray ? h1Raw : h2Raw;

    // Same rules as CSS `shorter hue` / `longer hue`
    let dh = h2 - h1;
    if (hue === "shorter") {
      if (dh > 180) dh -= 360;
      else if (dh < -180) dh += 360;
    } else {
      if (dh > 0 && dh < 180) dh -= 360;
      else if (dh <= 0 && dh > -180) dh += 360;
    }

    const colors: string[] = [];

    for (let i = 0; i < steps; i++) {
      const t = applyGamma(i / (steps - 1), tempGamma);
      const L = L1 + (L2 - L1) * t;
      const C = C1 + (C2 - C1) * t;
      const h = (((h1 + dh * t) % 360) + 360) % 360;
      colors.push(oklchToHex(L, C, h));
    }

    return colors;
  };


  // Debounce the actual state updates (which trigger URL updates)
  useEffect(() => {
    const timer = setTimeout(() => {
      setSteps(tempSteps);
    }, 150); // Small delay to batch updates after drag ends
    return () => clearTimeout(timer);
  }, [tempSteps]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setGamma(tempGamma);
    }, 150);
    return () => clearTimeout(timer);
  }, [tempGamma]);

  // Sync temp values when actual values change from external sources (URL load, reset)
  useEffect(() => {
    setTempSteps(steps);
  }, [steps]);

  // Intro: on first open, Step Count counts up from its minimum to the current
  // value, one step per tick, so the slider moves and the strip opens tile by tile.
  // Declared after the sync above so it wins on mount. Skipped for reduced motion
  useEffect(() => {
    if (introStart === null) return;

    const target = steps;
    let current = introStart;
    // Undo the sync above, which set the real value on mount
    setTempSteps(introStart);
    const timer = setInterval(() => {
      current += 1;
      setTempSteps(current);
      if (current >= target) clearInterval(timer);
    }, 60);

    // Unmounting (or StrictMode's dev remount) mid-count lands on the real value
    return () => {
      clearInterval(timer);
      setTempSteps(target);
    };
    // Mount only: it plays once, from the values the page opened with
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setTempGamma(gamma);
  }, [gamma]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setContrast(tempContrast);
    }, 150);
    return () => clearTimeout(timer);
  }, [tempContrast]);

  useEffect(() => {
    setTempContrast(contrast);
  }, [contrast]);

  // Whether every value is at its default; the reset button is disabled then
  const isDefault =
    JSON.stringify(colors) === JSON.stringify(defaultColors) &&
    steps === defaultSteps &&
    method === defaultMethod &&
    displayMode === defaultDisplayMode &&
    gamma === defaultGamma &&
    hue === defaultHue &&
    contrast === defaultContrast &&
    via === defaultVia;

  // Bumped on each reset to replay the icon's spin (0 = no spin on first load)
  const [resetSpin, setResetSpin] = useState(0);

  const resetValues = () => {
    setResetSpin((n) => n + 1);
    setColors(defaultColors);
    setSteps(defaultSteps);
    setDisplayMode(defaultDisplayMode);
    setMethod(defaultMethod);
    setGamma(defaultGamma);
    setHue(defaultHue);
    setContrast(defaultContrast);
    setVia(defaultVia);
    setTempSteps(defaultSteps);
    setTempGamma(defaultGamma);
    setTempContrast(defaultContrast);

    // Update ref immediately before URL update
    colorsRef.current = defaultColors;
    updateURL();
  };

  const interpolateVia = (c1: string, c2: string, steps: number): string[] => {
    const midColor = VIA_HEX[via];
    const half = Math.ceil(steps / 2);
    const firstHalf = interpolateLab(c1, midColor, half);
    const secondHalf = interpolateLab(midColor, c2, steps - half + 1).slice(1);
    return [...firstHalf, ...secondHalf];
  };

  const interpolatePair = (c1: string, c2: string, steps: number): string[] => {
    switch (method) {
      case "rgb":
        return interpolateRgb(c1, c2, steps);
      case "lrgb":
        return interpolateLrgb(c1, c2, steps);
      case "lab":
        return interpolateLab(c1, c2, steps);
      case "oklch":
        return interpolateOklch(c1, c2, steps);
      case "via":
        return interpolateVia(c1, c2, steps);
      default:
        return [];
    }
  };

  const getGradient = (): string[] => {
    if (colors.length < 2) return [];

    const segments = colors.length - 1;
    const stepsPerSegment = Math.floor(tempSteps / segments);
    const remainder = tempSteps % segments;

    const allColors: string[] = [];

    for (let i = 0; i < segments; i++) {
      const segmentSteps = stepsPerSegment + (i < remainder ? 1 : 0);
      const segmentColors = interpolatePair(
        colors[i],
        colors[i + 1],
        segmentSteps + 1,
      );

      if (i === 0) {
        allColors.push(...segmentColors);
      } else {
        allColors.push(...segmentColors.slice(1));
      }
    }

    return adjustSteps(allColors.slice(0, tempSteps));
  };

  // Contrast, applied in OKLCH to the finished steps so it works with every
  // interpolation method: stretches lightness around the steps' own average
  const adjustSteps = (list: string[]): string[] => {
    if (tempContrast === 100) return list;

    const lch = list.map((hex) => rgbToOklch(...hexToRgb(hex)));
    const pivot = lch.reduce((sum, [L]) => sum + L, 0) / lch.length;
    const k = tempContrast / 100;

    return lch.map(([L, C, h]) =>
      oklchToHex(Math.max(0, Math.min(1, pivot + (L - pivot) * k)), C, h),
    );
  };

  // Uses the same steps as the Steps view, so both show the adjustments
  const getCssGradient = (): string => {
    if (gradient.length < 2) return "";
    return `linear-gradient(to right, ${gradient.join(", ")})`;
  };

  const addColor = () => {
    if (colors.length < 5) {
      const lastColor = colors[colors.length - 1];
      const [r, g, b] = hexToRgb(lastColor);
      const [L, a, bLab] = rgbToLab(r, g, b);
      const angle = Math.PI / 4;
      const aNew = a * Math.cos(angle) - bLab * Math.sin(angle);
      const bLabNew = a * Math.sin(angle) + bLab * Math.cos(angle);
      const [rNew, gNew, bNewRgb] = labToRgb(L, aNew, bLabNew);
      const newColor = rgbToHex(rNew, gNew, bNewRgb);

      const newColors = [...colors, newColor];
      setColors(newColors);

      // Keep at least one step per color (the Step Count slider starts there too)
      if (tempSteps < newColors.length) {
        setTempSteps(newColors.length);
        setSteps(newColors.length);
      }

      // Update ref immediately before URL update
      colorsRef.current = newColors;
      updateURL();
    }
  };

  const removeColor = (index: number) => {
    if (colors.length > 2) {
      const newColors = colors.filter((_, i) => i !== index);
      setColors(newColors);

      // Update ref immediately before URL update
      colorsRef.current = newColors;
      updateURL();
    }
  };

  const updateColor = (index: number, value: string) => {
    const newColors = [...colors];
    newColors[index] = normalizeHex(value);
    setColors(newColors);
  };

  const gradient = getGradient();

  const generateSVG = (): string => {
    const width = 45;
    const height = 100;
    const rectWidth = width;

    let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * gradient.length}" height="${height}" viewBox="0 0 ${width * gradient.length} ${height}">\n`;

    gradient.forEach((color, index) => {
      svgContent += `  <rect x="${index * width}" y="0" width="${rectWidth}" height="${height}" fill="${color}"/>\n`;
    });

    svgContent += `</svg>`;
    return svgContent;
  };

  const copyToClipboard = async () => {
    const svg = generateSVG();
    try {
      await navigator.clipboard.writeText(svg);
      addSnackbar("SVG copied to clipboard", 1000);
    } catch (err) {
      addSnackbar("Failed to copy", 1000);
    }
  };

  const downloadSVG = () => {
    const currentDateTime = new Date()
      .toISOString()
      .replace(/[^\w]/g, "")
      .slice(0, 15);

    const svg = generateSVG();
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mix-${gradient.length}-steps-${currentDateTime}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyCSSGradient = async () => {
    const rgbColors = gradient.map((hex) => {
      const [r, g, b] = hexToRgb(hex);
      return `rgb(${r}, ${g}, ${b})`;
    });
    const cssGradient = `background: linear-gradient(to right, ${rgbColors.join(", ")});`;

    try {
      await navigator.clipboard.writeText(cssGradient);
      addSnackbar("CSS copied to clipboard", 1000);
    } catch (err) {
      addSnackbar("Failed to copy", 1000);
    }
  };

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      addSnackbar("Link copied to clipboard", 1000);
    } catch (err) {
      addSnackbar("Failed to copy link", 1000);
    }
  };

  const copyHex = async (color: string) => {
    try {
      await navigator.clipboard.writeText(color.toUpperCase());
      addSnackbar(
        <text>
          <text data-opacity="60">Color copied</text>{" "}
          <text data-weight="700" data-text-transform="uppercase" data-font-feature="tnum">
            {color.replace("#", "")}
          </text>
        </text>,
        1500,
        "color-mixer-hex",
        true,
      );
    } catch {
      addSnackbar("Failed to copy", 1000);
    }
  };

  const svgToPng = (
    svgString: string,
    width: number,
    height: number,
  ): Promise<File> => {
    return new Promise((resolve, reject) => {
      const blob = new Blob([svgString], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");

        const scale = 2;
        canvas.width = width * scale;
        canvas.height = height * scale;
        const ctx = canvas.getContext("2d");
        ctx?.scale(scale, scale);
        ctx?.drawImage(img, 0, 0);

        canvas.toBlob((blob) => {
          URL.revokeObjectURL(url);
          if (blob)
            resolve(new File([blob], "gradient.png", { type: "image/png" }));
          else reject();
        }, "image/png");
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject();
      };
      img.src = url;
    });
  };

  // Unused while the native Share menu item is commented out
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleNativeShare = async () => {
    if (!("share" in navigator)) return;

    const svg = generateSVG();
    const width = 45 * gradient.length;
    const height = 100;

    const shareData: ShareData = { url: window.location.href };

    try {
      const file = await svgToPng(svg, width, height);
      if (navigator.canShare?.({ files: [file] })) {
        shareData.files = [file];
      }
    } catch {
      // share URL only
    }

    try {
      await navigator.share(shareData);
    } catch (err) {
      if ((err as DOMException).name !== "AbortError") console.error(err);
    }
  };

  const menuItems = [
    // Native share is hidden for now; uncomment to bring it back
    // ...("share" in navigator
    //   ? [
    //       {
    //         icon: <Share strokeWidth={1.5} size={20} />,
    //         title: "Share",
    //         description: "Send gradient via...",
    //         onClick: handleNativeShare,
    //       },
    //     ]
    //   : []),

    {
      icon: <ArrowDown strokeWidth={1.5} size={20} />,
      title: "Download",
      description: "Save gradient for later",
      onClick: downloadSVG,
    },
    {
      icon: <Copy strokeWidth={1.5} size={20} />,
      title: "Copy",
      description: "Paste in Figma or code ...",
      onClick: copyToClipboard,
    },
    // The Share Link button next to Export does this now
    { icon: <Link2 strokeWidth={1.5} size={20} />, title: "Share Link", description: "Copy URL for sharing", onClick: copyShareLink, },
    {
      icon: <Braces strokeWidth={1.5} size={20} />,
      title: "CSS",
      description: "Paste into your stylesheet",
      onClick: copyCSSGradient,
    },
  ];

  return (
    <group data-align="start" data-direction="column" data-height="fit">
      <group
        data-position="center"
        data-max-length="1200"
        data-space="adaptive-30-50"
        data-gap="30"
      >
        {/* colors */}

        <group data-direction="column" data-gap="15">




          <group data-gap="15" data-direction="column" data-align="center" data-text-align="center" data-space="15">
              <text
                data-weight="700"
                data-wrap="balance"
                data-text-size="large"
                data-font-type="hero"
                data-line="1"
                
              >
                Mix Colors & <br></br>Create Gradients
              </text>
            <text
              data-wrap="wrap"
              data-max-length="340"
              data-line="1.3"
              data-opacity="50"
            >
             Build vivid gradients and palettes from up to five colors,
                  with no muddy middle tones.
            </text>
          </group>



          <group
            data-width="auto"
            data-wrap="no"
            data-gap="10"
            data-align="center"
            data-justify="center"
          >
            {colors.map((color, index) => (
              <group
                key={index}
                data-align="center"
                data-width="auto"
                data-wrap="no"
                data-gap="5"
                data-animation-name="zoom-in"
                data-animation-duration="2"
              >
                <group data-width="auto" data-align="center">
                  <Popover
                    data-space="5"
                    data-radius="0"
                    data-elevation="0"
                    data-contain="visible"
                    data-background="none"
                    content={(closePopover) => (
                      <group
                        data-width="auto"
                        data-direction="column"
                        data-gap="5"
                      >
                        <group
                          data-animation-name="appear-bottom"
                          data-fill-mode="backwards"
                          data-animation-duration="2.25"
                          data-elevation="2"
                          data-index="3"
                          data-background="context"
                          data-space="5"
                          data-radius="20"
                          data-direction="column"
                          data-name="cred-react-colorful"
                          data-width="auto"
                          data-gap="5"
                        >
                          <HexColorPicker
                            color={color}
                            onChange={(newColor) =>
                              updateColor(index, newColor)
                            }
                            onMouseUp={() => {
                              // Update URL when user releases mouse
                              updateURL();
                            }}
                            onTouchEnd={() => {
                              // Update URL when user releases touch
                              updateURL();
                            }}
                          />
                        </group>

                        <group
                          data-elevation="2"
                          data-background="context"
                          data-space="5"
                          data-radius="20"
                          data-animation-name="appear-top"
                          data-fill-mode="backwards"
                          data-animation-duration="3.25"
                          data-index="1"
                          data-direction="column"
                        >
                          <group
                            data-name="autoseparation"
                            data-pointer-event={isMobile ? "none" : undefined}
                          >
                            <group
                              data-wrap="no"
                              data-radius="15"
                              data-contain=""
                              data-direction="column"
                              data-interactive=""
                              data-over-color="neutral"
                              data-font-feature="tnum"
                              data-max-length="160"
                            >
                              <HexColorInput
                                data-text-transform="uppercase"
                                data-length="content"
                                color={color}
                                onChange={(newColor) =>
                                  updateColor(index, newColor)
                                }
                                onBlur={() => {
                                  // Normalize short hex to full on blur and sync URL
                                  const normalized = normalizeHex(color);
                                  if (normalized !== color) {
                                    updateColor(index, normalized);
                                  }
                                  updateURL();
                                }}
                                data-name="input-reset"
                                data-space="15"
                                data-text-align="center"
                                name="theme-color-hex"
                              />
                            </group>
                          </group>

                          {colors.length > 2 && (
                            <group
                              data-name="autoseparation"
                              data-align="center"
                              data-direction="column"
                            >
                              <separator
                                data-horizontal=""
                                data-max-length="100"
                              ></separator>
                              <Ripple>
                                <group
                                  data-contain=""
                                  data-ink-color="neutral"
                                  data-space="15"
                                  data-interactive=""
                                  data-over-color="neutral"
                                  data-cursor="pointer"
                                  data-radius="15"
                                  data-align="center"
                                  data-wrap="no"
                                  data-justify="center"
                                  data-gap="10"
                                  onClick={() => {
                                    removeColor(index);
                                    closePopover();
                                  }}
                                >
                                  <group data-width="auto">
                                    <text>Remove</text>
                                  </group>
                                </group>
                              </Ripple>
                            </group>
                          )}
                        </group>
                      </group>
                    )}
                    onOpenChange={(isOpen) => {
                      isPickerOpenRef.current = isOpen;
                      if (!isOpen) {
                        // Update URL when picker closes
                        updateURL();
                        //    console.log( isPickerOpenRef.current)
                      }
                    }}
                  >
                    <group>
                      <Ripple>
                        <group
                          data-ink-color="neutral"
                          data-contain=""
                          data-width="auto"
                          data-over-color="neutral"
                          data-space="10"
                          data-interactive=""
                          data-cursor="pointer"
                          data-align="center"
                          data-wrap="no"
                          data-radius="30"
                        >
                          <group
                            data-interact=""
                            data-length="30"
                            data-height="30"
                            data-radius="30"
                            data-border="outline-soft"
                            style={{ backgroundColor: color }}
                          ></group>
                        </group>
                      </Ripple>
                    </group>
                  </Popover>
                </group>
              </group>
            ))}

            {colors.length < 5 && (
              <>
                <Ripple>
                  <group
                    // data-background="adaptive-gray"
                    data-ink-color="neutral"
                    data-contain=""
                    data-width="auto"
                    data-over-color="neutral"
                    data-space="15"
                    data-interactive=""
                    data-cursor="pointer"
                    data-radius="30"
                    onClick={addColor}
                    data-animation-name="zoom-in"
                    data-animation-duration="3"
                  >
                    <group data-interact="" data-width="auto">
                      <Plus size={20} strokeWidth={1.5} />
                    </group>
                  </group>
                </Ripple>
              </>
            )}
          </group>
        </group>

        <separator data-horizontal="dotted" data-opacity="20"></separator>

        <group data-direction="column" data-index="3" data-space-vertical="30">
          <group data-height="70" data-adaptive="desktop"></group>

          {/* <group>
              <text
                data-weight="700"
                data-wrap="preline"
                data-text-size="large"
                data-ellipsis=""
                data-font-type="hero"
                data-line="1"
              >
                Preview your
                <br /> perfect mix
              </text>
            </group> */}

          <group data-width="auto" data-position="center">
            {/* The glow and the card tilt together. The stage fills this auto-width
                  wrapper, so the tilt area is the card itself */}
            <TiltedCard maxTilt={8} lift={20} float reverse>
              {/* Glow: a blurred copy of the mix behind the card. Groups are
                  position: relative, so the card after it paints on top */}
              <group
                data-position="absolute"
                data-top="0"
                data-left="0"
                data-height="fit"
                data-radius="25"
                data-filter="blur-60"
                data-opacity="40"
                data-pointer-event="none"
                aria-hidden="true"
                style={{ background: getCssGradient() }}
              />

              <group
                data-space="5"
                data-radius="25"
                data-width="auto"
                data-elevation="2"

                // data-background="context"
              >
                {displayMode === "steps" ? (
                  // The strip's width follows the step count (45px tiles overlapping by 1px)
                  // and transitions, while the tiles flex to fill it: a new step opens up
                  // from the others and a removed one closes, keeping up with the slider
                  <group
                    data-wrap="no"
                    data-contain=""
                    data-width="auto"
                    data-radius="20"
                    data-transition-prop="width"
                    //data-timing="fancy"
                    data-duration=".125"
                    style={{ width: gradient.length * 44 + 1 }}
                  >
                    {gradient.map((color, index) => (
                      <group
                        key={index}
                        data-length="45"
                        data-margin-left={index === 0 ? undefined : "-1"}
                        data-fit="1"
                        //  data-react="grow-1.5"
                        //  data-duration="1.25"
                      >
                        <Tooltip distance={-10} delay={500} data-space="15" data-radius="15" motion="zoom" content={<text data-text-transform="uppercase" data-font-feature="tnum">{color.replace("#", "")}</text>}>
                          <group>
                          <Ripple>
                          <group
                            data-interactive=""
                            data-cursor="pointer"
                            data-ink-color="neutral"
                            role="button"
                            tabIndex={0}
                            aria-label={`Copy ${color.replace("#", "").toUpperCase()}`}
                            onClick={() => copyHex(color)}
                            onKeyDown={(e: React.KeyboardEvent) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                copyHex(color);
                              }
                            }}
                            data-over-color="neutral"
                            data-contain=""
                            data-height="100"
                            data-shrink="no"
                            data-direction="column"
                            data-justify="end"
                            data-wrap="no"
                            data-origin="left"
                            //  data-transition-prop="background-color"

                            //   data-duration=".175"
                            style={{
                              backgroundColor: color,
                            }}
                          />
                          </Ripple>
                          </group>
                        </Tooltip>
                      </group>
                    ))}
                  </group>
                ) : (
                  // Same width as the Steps strip, so switching views keeps the card's size
                  <group
                    data-radius="20"
                    data-contain=""
                    data-height="100"
                    data-width="auto"
                    data-transition-prop="width"
                    data-duration=".125"
                    style={{
                      width: gradient.length * 44 + 1,
                      background: getCssGradient(),
                    }}
                  />
                )}
              </group>
            </TiltedCard>
          </group>

          <group data-height="70" data-adaptive="desktop"></group>
        </group>
        {/* configs + actions */}

        <group
          data-type="grid"
          data-grid-template="300"
          data-gap="30"
          data-row-gap="15"
          data-align="start"
        >
          <group
            data-direction="column"
            data-gap="30"
            data-space-bottom="15"
            data-align="start"
          >
            <ConfigSwap
              label="Display"
              options={DISPLAY_MODES}
              value={displayMode}
              onSelect={(value) => setDisplayMode(value as DisplayMode)}
            />

              <text
              data-wrap="wrap"
              data-line="1.3"
              data-opacity="60"
              data-length="300"

            >
              Tap a swatch to recolor it, tune the blend, then export it or
              share a link to the mix.
            </text>

            <group data-width="auto" data-gap="30">
              <separator data-horizontal="dotted" data-opacity="20"></separator>

              <group data-gap="10" data-width="auto">
                <Popover
                  data-background="fg"
                  bottomsheet
                  data-space="5"
                  data-radius="20"
                  content={(closePopover, isBottomSheet) => (
                    <group
                      data-direction="column"
                      data-length="250"
                      onClick={closePopover}
                      data-contain=""
                    >
                      {menuItems.map((item, index) => (
                        <group
                          key={item.title}
                          data-name="autoseparation"
                          data-animation-name="appear-bottom"
                          data-fill-mode="backwards"
                          data-animation-duration={2 + index * 0.5}
                        >
                          <separator
                            data-horizontal=""
                            data-margin-horizontal="10"
                            data-opacity="5"
                          ></separator>

                          <MenuItem
                            icon={item.icon}
                            title={item.title}
                            description={item.description}
                            onClick={item.onClick}
                            data-space={isBottomSheet ? "20" : "15"}
                            data-gap={isBottomSheet ? "20" : "15"}
                          />
                        </group>
                      ))}
                      {isBottomSheet && (
                        <>
                          <group data-height="20"></group>
                          <group data-direction="column">
                            <SheetCloseButton onClose={closePopover} label="Close" />
                          </group>
                        </>
                      )}
                    </group>
                  )}
                >
                  <group data-width="auto">
                    <Ripple>
                      <group
                        data-contain=""
                        data-space="15"
                        data-space-horizontal="20"
                        data-align="center"
                        data-justify="center"
                        data-background="text"
                        data-color="main-background"
                        data-width="auto"
                        data-interactive=""
                        data-over-color="neutral"
                        data-radius="15"
                        data-cursor="pointer"
                      >
                        <text>Export Gradient</text>
                      </group>
                    </Ripple>
                  </group>
                </Popover>

                {/* <Tooltip
                  data-space="15"
                  data-radius="15"
                  placement="top"
                  delay={500}
                  content="Copy a link to this mix"
                >
                  <group data-width="auto">
                    <Ripple>
                      <group
                        data-contain=""
                        data-space-horizontal="15"
                        data-height="45"
                        data-width="auto"
                        data-interactive=""
                        data-over-color="neutral"
                        data-background="adaptive-gray"
                        data-radius="15"
                        data-cursor="pointer"
                        data-align="center"
                        data-gap="10"
                        onClick={copyShareLink}
                        data-wrap="no"
                      >
                        <text>Copy Link</text>
                      </group>
                    </Ripple>
                  </group>
                </Tooltip> */}

                <Tooltip
                  data-space="15"
                  data-radius="15"
                  placement="top"
                  delay={500}
                  content="Reset all your adjustments to begin again."
                >
                  <group data-width="auto" data-disabled={isDefault}>
                    <Ripple>
                      <group
                        data-contain=""
                        data-shrink="no"
                        data-cursor="pointer"
                        data-interactive=""
                        data-over-color="neutral"
                        data-height="45"
                        data-align="center"
                        data-justify="center"
                        data-radius="15"
                        data-space-horizontal="20"
                        data-background="adaptive-gray"
                        data-width="auto"
                        onClick={resetValues}
                      >
                        <group
                          key={resetSpin}
                          data-width="auto"
                          data-interact=""
                          data-opacity={isDefault ? "30" : ""}
                          data-animation-name={
                            resetSpin ? "rotate-ccw" : undefined
                          }
                          data-animation-timing="fancy"
                          data-animation-duration="6"
                        >
                          <IconReset size={20} stroke={1.5}></IconReset>
                        </group>
                      </group>
                    </Ripple>
                  </group>
                </Tooltip>
              </group>
            </group>
          </group>

          <group data-direction="column" data-gap="15">
            <ConfigSlider
              label="Step Count"
              start={Math.max(3, colors.length)}
              end={12}
              value={tempSteps}
              onValueChange={(value) => setTempSteps(value)}
            />

            <ConfigSlider
              label="Gamma"
              start={0.5}
              end={2.5}
              step={0.1}
              value={tempGamma}
              onValueChange={(value) => setTempGamma(value)}
              format={(value) => value.toFixed(1)}
            />

            <ConfigSlider
              label="Contrast"
              start={50}
              end={150}
              step={5}
              value={tempContrast}
              onValueChange={(value) => setTempContrast(value)}
              format={(value) => `${value}%`}
            />
          </group>

          <group data-direction="column" data-gap="15">
            <ConfigSelect
              label="Interpolation"
              options={METHODS}
              value={method}
              onSelect={(value) => setMethod(value as InterpolationMethod)}
              bottomsheet
            />

            <ConfigSwap
              label="Hue Direction"
              hint={method === "oklch" ? undefined : "OKLCH only"}
              options={HUE_DIRECTIONS}
              value={hue}
              onSelect={(value) => setHue(value as HueDirection)}
              disabled={method !== "oklch"}
            />

            <ConfigSelect
              label="Via Color"
              options={VIA_COLORS}
              value={via}
              onSelect={(value) => setVia(value as ViaColor)}
              bottomsheet
              disabled={method !== "via"}
            />
          </group>
        </group>
      </group>
    </group>
  );
};

export default ColorMixer;
