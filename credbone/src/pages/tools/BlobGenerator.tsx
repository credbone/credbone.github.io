import React, { useState, useEffect } from "react"; // add useCallback, useRef back with the segmented toggle
import ConfigSlider from "../../components/inputs/ConfigSlider";
import ConfigSwap from "../../components/inputs/ConfigSwap";
import ConfigSelect, {
  SelectOption,
} from "../../components/inputs/ConfigSelect";
import { useSnackbar } from "../../components/snackbar/SnackbarContainer";
import Popover from "../../components/popover";
import { SheetCloseButton } from "./PathBuilder/Panel";
import Ripple from "../../components/Ripple";
import { ArrowDown, Copy } from "lucide-react";
import MenuItem from "../../components/MenuItem";
import Tooltip from "../../components/tooltip";
import { IconReset } from "../../components/icon/credIcons";

type Mode = "fill" | "stroke";

const MODES: SelectOption[] = [
  { value: "fill", name: "Solid" },
  { value: "stroke", name: "Outline" },
];

// "none", "mirror" (left–right), or the number of times the shape repeats around its center
type Symmetry = "none" | "mirror" | "2" | "3" | "4";

const SYMMETRIES: SelectOption[] = [
  { value: "none", name: "None" },
  { value: "mirror", name: "Mirror", hint: "Left and right match" },
  { value: "2", name: "2×", hint: "Repeats twice around the center" },
  { value: "3", name: "3×", hint: "Repeats 3 times around the center" },
  { value: "4", name: "4×", hint: "Repeats 4 times around the center" },
];

// Blobs are drawn on a 100×100 grid with points reaching its edges, so the view is padded
// by half the widest stroke (20 / 10 / 2 = 1) to keep outlines from being cut off
const VIEWBOX = "-1 -1 102 102";

const generator = ({
  size = 100,
  growth = 6,
  edges = 6,
  seed = null as number | null,
  symmetry = "none" as Symmetry,
} = {}) => {
  var { destPoints, seedValue } = _createPoints(
    size,
    growth,
    edges,
    seed,
    symmetry,
  );
  var path = _createSvgPath(destPoints);
  return { path, seedValue };
};

const _toRad = (deg: number) => deg * (Math.PI / 180.0);

// Angles start at the top (-90°), so a mirror over the vertical axis maps slice i to n - i
// for any count, and radial copies start from the top too
const _divide = (count: number) => {
  var deg = 360 / count;
  return Array(count)
    .fill("a")
    .map((_, i) => -90 + i * deg);
};

const _randomDoubleGenerator = (s: number) => {
  var mask = 0xffffffff;
  var m_w = (123456789 + s) & mask;
  var m_z = (987654321 - s) & mask;
  return function () {
    m_z = (36969 * (m_z & 65535) + (m_z >>> 16)) & mask;
    m_w = (18000 * (m_w & 65535) + (m_w >>> 16)) & mask;
    var result = ((m_z << 16) + (m_w & 65535)) >>> 0;
    result /= 4294967296;
    return result;
  };
};

const _magicPoint = (value: number, min: number, max: number) => {
  let radius = min + value * (max - min);
  if (radius > max) {
    radius = radius - min;
  } else if (radius < min) {
    radius = radius + min;
  }
  return radius;
};

// Two decimals, not whole units: rounding 47.5 and 52.5 both up would break mirrored pairs
const _round = (value: number) => Math.round(value * 100) / 100;

const _point = (origin: number, radius: number, degree: number) => {
  var x = origin + radius * Math.cos(_toRad(degree));
  var y = origin + radius * Math.sin(_toRad(degree));
  return [_round(x), _round(y)];
};

const _shuffle = (array: any[]) => {
  array.sort(() => Math.random() - 0.5);
  return array;
};

// Radial symmetry needs a whole number of points per copy, so the count rounds up
// to the next multiple (10 edges at 3× gives 12)
const _edgeCount = (edges: number, symmetry: Symmetry) => {
  const copies = symmetry === "none" || symmetry === "mirror" ? 1 : Number(symmetry);
  return Math.ceil(edges / copies) * copies;
};

// Which random radius each slice uses: its own, its mirrored partner's, or the matching
// slice of the first copy
const _sourceSlice = (i: number, count: number, symmetry: Symmetry) => {
  if (symmetry === "none") return i;
  if (symmetry === "mirror") return Math.min(i, (count - i) % count);
  return i % (count / Number(symmetry));
};

const _createPoints = (
  size: number,
  minGrowth: number,
  edges: number,
  seed: number | null,
  symmetry: Symmetry,
) => {
  let outerRad = size / 2;
  let innerRad = minGrowth * (outerRad / 10);
  let center = size / 2;
  let edgesCount = _edgeCount(edges, symmetry);
  let slices = _divide(edgesCount);
  let maxRandomValue = _shuffle([99, 999, 9999, 99999, 999999])[0];
  let id = Math.floor(Math.random() * maxRandomValue);
  let seedValue = seed || id;
  let randVal = _randomDoubleGenerator(seedValue);
  let radii = slices.map(() => _magicPoint(randVal(), innerRad, outerRad));
  let destPoints = slices.map((degree, i) =>
    _point(center, radii[_sourceSlice(i, edgesCount, symmetry)], degree),
  );
  return { destPoints, seedValue };
};

const _createSvgPath = (points: string | any[]) => {
  let svgPath = "";
  var mid = [
    (points[0][0] + points[1][0]) / 2,
    (points[0][1] + points[1][1]) / 2,
  ];
  svgPath += "M" + mid[0] + "," + mid[1];
  for (var i = 0; i < points.length; i++) {
    var p1 = points[(i + 1) % points.length];
    var p2 = points[(i + 2) % points.length];
    mid = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    svgPath += "Q" + p1[0] + "," + p1[1] + "," + mid[0] + "," + mid[1];
  }
  svgPath += "Z";
  return svgPath;
};

const BlobGenerator: React.FC = () => {
  const [mode, setMode] = useState<Mode>("stroke");
  const [symmetry, setSymmetry] = useState<Symmetry>("none");
  const [strokeWidth, setStrokeWidth] = useState(10);
  const [blobCount, setBlobCount] = useState(9);

  const [points, setPoints] = useState(10);
  const [growth, setGrowth] = useState(3);
  // Per layer: % each one shrinks by
  const [nesting, setNesting] = useState(0);
  const [paths, setPaths] = useState<string[]>([""]);

  /* Segmented mode toggle indicator: kept for later use with the commented toggle below
  const modeToggleRef = useRef<HTMLDivElement>(null);
  const modeIndicatorRef = useRef<HTMLDivElement>(null);
  const [modeIndicatorStyle, setModeIndicatorStyle] = useState({
    left: 0,
    width: 0,
  });

  // Mode indicator: tracks the selected option relative to the toggle container
  const updateModeIndicator = useCallback(() => {
    if (!modeToggleRef.current) return;

    const container = modeToggleRef.current;
    const selected = container.querySelector<HTMLElement>(
      '[data-selected="true"]',
    );
    if (!selected) return;

    const containerRect = container.getBoundingClientRect();
    const selectedRect = selected.getBoundingClientRect();

    // The indicator's own data-space pads the fill inward, so grow and shift the wrapper by it
    const indicatorStyle = modeIndicatorRef.current
      ? getComputedStyle(modeIndicatorRef.current)
      : null;
    const padLeft = indicatorStyle ? parseFloat(indicatorStyle.paddingLeft) : 0;
    const padRight = indicatorStyle
      ? parseFloat(indicatorStyle.paddingRight)
      : 0;

    setModeIndicatorStyle({
      // clientLeft offsets the container border, since absolute positioning starts inside it
      left:
        selectedRect.left - containerRect.left - container.clientLeft - padLeft,
      width: selectedRect.width + padLeft + padRight,
    });
  }, []);

  // Fire on selection change
  useEffect(() => {
    updateModeIndicator();
  }, [mode, updateModeIndicator]);

  // Fire on resize
  useEffect(() => {
    const ro = new ResizeObserver(updateModeIndicator);
    if (modeToggleRef.current) ro.observe(modeToggleRef.current);
    return () => ro.disconnect();
  }, [updateModeIndicator]);
  */

  useEffect(() => {
    let current = 3;
    const interval = setInterval(() => {
      current += 1;
      setGrowth(current);
      if (current >= 7) clearInterval(interval);
    }, 120);
    return () => clearInterval(interval);
  }, []);

  const generatePaths = (count: number, edges: number, growthVal: number) =>
    Array.from(
      { length: count },
      () => generator({ edges, growth: growthVal, symmetry }).path,
    );

  useEffect(() => {
    setPaths(generatePaths(blobCount, points, growth));
  }, [points, growth, symmetry]);

  // Keep path count in sync when blobCount changes without regenerating existing paths
  useEffect(() => {
    setPaths((prev) => {
      if (blobCount > prev.length) {
        const extra = generatePaths(blobCount - prev.length, points, growth);
        return [...prev, ...extra];
      }
      return prev.slice(0, blobCount);
    });
  }, [blobCount]);

  const regenerateBlob = () => {
    setPaths(generatePaths(blobCount, points, growth));
  };

  // Reset turns on with the first customization and stays on until pressed;
  // the intro growth animation doesn't count
  const [touched, setTouched] = useState(false);
  const touch =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setTouched(true);
    };

  // Bumped on each reset to replay the icon's spin (0 = no spin on first load)
  const [resetSpin, setResetSpin] = useState(0);

  const resetBlob = () => {
    setTouched(false);
    setResetSpin((n) => n + 1);
    setMode("stroke");
    setSymmetry("none");
    setStrokeWidth(10);
    setBlobCount(9);
    setPoints(10);
    setGrowth(7);
    setNesting(0);
  };

  // Solid layers darken one by one, so the last (innermost when nested) is the darkest;
  // shared by the preview and the export so they match
  const layerOpacity = (i: number) =>
    mode === "fill" && paths.length > 1
      ? 1 - ((paths.length - i) / (paths.length + 1)) * 0.8
      : 1;

  // Each layer shrinks a step more than the one before, around the center.
  // At 10 layers and 10% the last one is still 10% of the full size
  const layerScale = (i: number) => 1 - (i * nesting) / 100;

  // Stroke divided by the layer's scale, so every outline draws at the same width
  const layerStroke = (i: number) => strokeWidth / 10 / layerScale(i);

  const getPathAttrs = (i: number) => {
    const opacity = layerOpacity(i);
    const opacityAttr = opacity < 1 ? ` opacity='${opacity.toFixed(2)}'` : "";

    return mode === "fill"
      ? `fill='currentColor'${opacityAttr}`
      : `fill='none' stroke='currentColor' stroke-width='${_round(layerStroke(i))}'`;
  };

  // Same as the preview's CSS scale, around (50, 50)
  const getLayerTransform = (i: number) => {
    const scale = layerScale(i);
    if (scale === 1) return "";
    return ` transform='translate(50 50) scale(${_round(scale)}) translate(-50 -50)'`;
  };

  const buildSVG = () => {
    const pathElements = paths
      .map(
        (p, i) =>
          `  <path d='${p}' ${getPathAttrs(i)}${getLayerTransform(i)}/>`,
      )
      .join("\n");
    return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${VIEWBOX}'>\n${pathElements}\n</svg>`;
  };

  const exportSVG = () => {
    const currentDateTime = new Date()
      .toISOString()
      .replace(/[^\w]/g, "")
      .slice(0, 15);

    const svgBlob = new Blob([buildSVG()], { type: "image/svg+xml" });
    const url = URL.createObjectURL(svgBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `blob-${currentDateTime}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const { addSnackbar } = useSnackbar();

  const copySVGToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(buildSVG());
      addSnackbar("SVG copied to clipboard", 1000);
    } catch (err) {
      addSnackbar("Failed to copy", 1000);
    }
  };

  const menuItems = [
    {
      icon: <ArrowDown strokeWidth={1.5} size={20} />,
      title: "Download",
      description: "Save blob for later",
      onClick: exportSVG,
    },
    {
      icon: <Copy strokeWidth={1.5} size={20} />,
      title: "Copy",
      description: "Paste in Figma or code",
      onClick: copySVGToClipboard,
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
        {/* header (same as Pattern Maker's) */}
        <group data-gap="15" data-direction="column" data-align="start">



          <group data-gap="15" data-space="15" data-direction="column" data-align="center" data-text-align="center">
              <text
                data-weight="700"
                data-wrap="balance"
                data-text-size="large"
                data-font-type="hero"
                data-line="1"
                
              >
                Don't skip your soul-blob.
              </text>
            <text
              data-wrap="wrap"
              data-max-length="300"
              data-line="1.3"
              data-opacity="50"
            >
                 Keep pressing the button until you find a blob you like and
              export it.
            </text>
          </group>



          <group data-gap="10"  data-wrap="no" data-justify="center" data-align="center">
            <Tooltip
              data-space="15"
              data-radius="15"
              placement="top"
              delay={500}
              content="Draw new blobs"
            >
              <group data-width="auto">
                <Ripple>
                  <group
                    data-ink-color="gray-shade-20"
                    data-contain=""
                    data-space-vertical="15"
                    data-space-horizontal="20"
                    data-align="center"
                    data-justify="center"
                    data-background="text"
                    data-color="main-background"
                    data-interactive=""
                    data-over-color="neutral"
                    data-radius="15"
                    data-cursor="pointer"
                    data-width="auto"
                    onClick={regenerateBlob}
                  >
                    <text>Randomize</text>
                  </group>
                </Ripple>
              </group>
            </Tooltip>

            <Popover
              bottomsheet
              data-space="5"
              data-radius="20"
              content={(closePopover, isBottomSheet) => (
                <group
                  data-direction="column"
                  data-length={isBottomSheet ? undefined : "240"}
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
                    data-space-vertical="15"
                    data-space-horizontal="20"
                    data-align="center"
                    data-justify="center"
                    data-background="adaptive-gray"
                    data-width="auto"
                    data-interactive=""
                    data-over-color="neutral"
                    data-radius="15"
                    data-cursor="pointer"
                  >
                    <text>Export Blob</text>
                  </group>
                </Ripple>
              </group>
            </Popover>

{/* <separator data-vertical="" data-height="20"></separator> */}

            <Tooltip
              data-space="15"
              data-radius="15"
              placement="top"

              delay={500}
              content="Reset all settings to default."
            >
              <group data-width="auto" data-disabled={!touched}>
                <Ripple>
                  <group
                    data-contain=""
                    data-shrink="no"
                 //   data-space-vertical="15"
                    data-space-horizontal="20"
                    data-height="45"
                    data-align="center"
                    data-justify="center"
                    data-background="adaptive-gray"
                    data-width="auto"
                    data-interactive=""
                    data-over-color="neutral"
                    data-radius="15"
                    data-cursor="pointer"
                    onClick={resetBlob}
                  >
                    {/* <text data-opacity={touched ? "" : "30"}>Reset</text> */}
<group
                      key={resetSpin}
                      data-width="auto"
                      data-interact=""
                      data-opacity={touched ? "" : "30"}
                      data-animation-name={resetSpin ? "rotate-ccw" : undefined}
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

        <separator data-horizontal="dotted" data-opacity="20"></separator>

        {/* preview */}
        <group
          data-space-vertical="30"
          data-justify="center"
          data-animation-name="appear-bottom"
          data-animation-duration="2"
        >
          <svg width="256" height="256" viewBox={VIEWBOX}>
            {paths.map((p, i) => {
              const opacity = layerOpacity(i);
              // The transform sits on a group, since the path already transitions d.
              // Its center is the viewBox's center (50, 50)
              return (
                <g
                  key={i}
                  data-origin="center"
                  style={{
                    transform: `scale(${layerScale(i)})`,
                  }}
                >
                  <path
                    data-duration="2.25"
                    data-transition-prop="d"
                    d={p}
                    fill={mode === "fill" ? "currentColor" : "none"}
                    stroke={mode === "stroke" ? "currentColor" : "none"}
                    strokeWidth={mode === "stroke" ? layerStroke(i) : 0}
                    opacity={opacity}
                  />
                </g>
              );
            })}
          </svg>
        </group>

        {/* settings: shape | layers | style (same grid as Pattern Maker) */}
        <group
          data-type="grid"
          data-grid-template="300"
          data-gap="30"
          data-row-gap="15"
          data-align="start"
        >
          <group data-direction="column" data-gap="15">
            <ConfigSlider
              label="Edges"
              start={3}
              end={12}
              value={points}
              onValueChange={touch(setPoints)}
            />

            <ConfigSlider
              label="Smoothness"
              start={2}
              end={9}
              value={growth}
              onValueChange={touch(setGrowth)}
            />

            <ConfigSelect
              label="Symmetry"
              options={SYMMETRIES}
              value={symmetry}
              onSelect={touch((value: string) => setSymmetry(value as Symmetry))}
              bottomsheet
            />
          </group>

          <group data-direction="column" data-gap="15">
            <ConfigSlider
              label="Amount"
              start={1}
              end={10}
              value={blobCount}
              onValueChange={touch(setBlobCount)}
            />

            <ConfigSlider
              label="Nesting"
              start={0}
              end={10}
              value={nesting}
              onValueChange={touch(setNesting)}
              format={(value) => `${value}%`}
            />
          </group>

          <group data-direction="column">
            <group data-width="auto">
              <ConfigSwap
                label="Blob Style"
                options={MODES}
                value={mode}
                onSelect={touch((v: string) => setMode(v as Mode))}
              />
            </group>

            {/* Mode toggle (segmented, sliding indicator): kept for later use.
                Restore together with the indicator logic above and the useCallback/useRef imports.
            <group data-justify="center">
              <group
                data-gap="15"
                data-space-vertical="20"
                data-align="center"
                data-wrap="no"
              >
                <group data-width="auto" data-space="5" data-opacity="40">
                  <text>Blob Style</text>
                </group>

                <group
                  ref={modeToggleRef}
                  data-fit="1"
                  data-gap="3"
                  data-space="3"
                  data-radius="15"
                  data-wrap="no"
                  data-background="adaptive-gray"
                >
                  // Rendered before the options so their labels paint above the fill
                  <group
                    ref={modeIndicatorRef}
                    data-position="absolute"
                    data-top="0"
                    data-left="0"
                    data-height="fit"
                    data-space="3"
                    data-pointer-event="none"
                    data-transition-prop="transform"
                    data-duration=".325"
                    data-timing="fancy"
                    style={{
                      width: modeIndicatorStyle.width,
                      transform: `translateX(${modeIndicatorStyle.left}px)`,
                    }}
                  >
                    <group
                      data-height="fit"
                      data-radius="12"
                      data-background="white"
                      data-border="outline"
                    ></group>
                  </group>
                  {(["fill", "stroke"] as const).map((m) => (
                    <Ripple key={m}>
                      <group
                        data-ink-color="none"
                        data-over-color="neutral"
                        key={m}
                        data-contain=""
                        data-height="40"
                        data-space-horizontal="20"
                        data-align="center"
                        data-justify="center"
                        data-selected={mode === m ? "true" : undefined}
                        data-color={mode === m ? "black" : ""}
                        data-radius="12"
                        data-cursor="pointer"
                        data-interactive=""
                        onClick={() => setMode(m)}
                      >
                        <text>{m === "fill" ? "Solid" : "Outline"}</text>
                      </group>
                    </Ripple>
                  ))}
                </group>
              </group>
            </group>
            */}

            {/* Stroke slider slides in for Outline only */}
            <group
              data-opacity={mode === "stroke" ? undefined : "0"}
              data-translate-vertical={mode === "stroke" ? undefined : "50%"}
              data-duration=".125"
              data-pointer-event={mode === "stroke" ? undefined : "none"}
              data-max-height={mode === "stroke" ? "70" : "0"}
            >
              <group data-height="15"></group>
              <group
                data-translate-vertical={mode === "stroke" ? undefined : "50%"}
                data-duration=".225"
              >
                <ConfigSlider
                  label="Stroke"
                  start={1}
                  end={20}
                  value={strokeWidth}
                  onValueChange={touch(setStrokeWidth)}
                />
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

export default BlobGenerator;
