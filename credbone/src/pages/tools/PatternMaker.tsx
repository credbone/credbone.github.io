import React, { useState, useRef, useEffect } from "react";
import { SVG_TILES, SVGTile, PATTERN_PRESETS, TILE_SECTIONS } from "./Tiles";

import Tooltip from "../../components/tooltip";
import { useSnackbar } from "../../components/snackbar/SnackbarContainer";
import Popover from "../../components/popover";
import { ArrowDown, Copy, Plus, Share2 } from "lucide-react";
import Ripple from "../../components/Ripple";
import MenuItem from "../../components/MenuItem";
import ConfigSlider from "../../components/inputs/ConfigSlider";
import ConfigSelect, {
  SelectOption,
} from "../../components/inputs/ConfigSelect";
// Shared with Path Builder for now; moves to components/ with the tools consistency work
import { SheetCloseButton } from "./PathBuilder/Panel";
import Scroll from "../../components/scroll";
import { useTheme } from "../../components/ThemeProvider";
import { IconReset } from "../../components/icon/credIcons";

// Tiles are drawn on a 48×48 grid (see Tiles.tsx)
const TILE = 48;

const TILE_BY_ID = new Map(SVG_TILES.map((tile) => [tile.id, tile]));

const SCALE = { min: 0.5, max: 2.5, step: 0.25, default: 1 };

// Only angles whose result still repeats on a square: 0° and 90° repeat every tile,
// 45° every √2 tiles (see repeatSize)
const ROTATIONS: SelectOption[] = [
  { value: "0", name: "0°" },
  { value: "45", name: "45°" },
  { value: "90", name: "90°" },
];

const PRESET_OPTIONS: SelectOption[] = PATTERN_PRESETS.map((preset) => ({
  value: preset.id,
  name: preset.name,
  hint: preset.hint,
}));

const readScale = (value: string | null): number => {
  const scale = Number(value);
  if (!value || !Number.isFinite(scale)) return SCALE.default;
  const snapped = Math.round(scale / SCALE.step) * SCALE.step;
  return Math.min(SCALE.max, Math.max(SCALE.min, snapped));
};

const readRotation = (value: string | null): number =>
  ROTATIONS.some((option) => option.value === value) ? Number(value) : 0;

// Side of the smallest square that tiles seamlessly once the pattern is scaled and rotated
const repeatSize = (scale: number, rotation: number) =>
  TILE * scale * (rotation % 90 === 0 ? 1 : Math.SQRT2);

// Grid positions (in tile units) of the copies needed to cover a size×size square
// after rotate(rotation) scale(scale), found by mapping its corners back into tile space.
// Extra copies from rounding are harmless: the export clips to the square
const tileOffsets = (size: number, scale: number, rotation: number) => {
  const rad = (rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const corners = [
    [0, 0],
    [size, 0],
    [0, size],
    [size, size],
  ].map(([x, y]) => [
    (x * cos + y * sin) / scale,
    (-x * sin + y * cos) / scale,
  ]);
  const xs = corners.map(([x]) => x);
  const ys = corners.map(([, y]) => y);
  const offsets: [number, number][] = [];
  for (
    let i = Math.floor(Math.min(...xs) / TILE);
    i < Math.ceil(Math.max(...xs) / TILE);
    i++
  ) {
    for (
      let j = Math.floor(Math.min(...ys) / TILE);
      j < Math.ceil(Math.max(...ys) / TILE);
      j++
    ) {
      offsets.push([i, j]);
    }
  }
  return offsets;
};

// Fisher–Yates, so every tile is equally likely
const pickRandomTiles = (count: number) => {
  const ids = SVG_TILES.map((tile) => tile.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, count);
};

// Mostly straight, so most results stay simple grids: 0° 70%, 45° 30%. No 90°: most tiles
// look the same as at 0°, so it would read as nothing changed
const pickRandomRotation = () => (Math.random() < 0.7 ? 0 : 45);

// Each tile at its own opacity, so tiles drawing the same line stack darker
const renderTiles = (tiles: SVGTile[]) =>
  tiles.map((tile) => {
    const Content = tile.content;
    return (
      <g key={tile.id} opacity={tile.opacity}>
        <Content />
      </g>
    );
  });

// The tile itself: one 48×48 cell at its own opacity
const TileThumb: React.FC<{ tile: SVGTile; size: number }> = ({
  tile,
  size,
}) => (
  <svg
    width={size}
    height={size}
    viewBox={`0 0 ${TILE} ${TILE}`}
    aria-hidden="true"
  >
    {renderTiles([tile])}
  </svg>
);

// Enter / Space for the toggles built on <group>
const onPressKey = (event: React.KeyboardEvent, action: () => void) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    action();
  }
};

const PatternMaker: React.FC = () => {
  // Initialize from URL parameters, or a random preset when the URL has no valid tiles
  const [initial] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const validTileIds = (params.get("tiles") ?? "")
      .split(",")
      .filter((id) => TILE_BY_ID.has(id));

    if (validTileIds.length > 0) {
      return {
        tiles: new Set(validTileIds),
        scale: readScale(params.get("scale")),
        rotation: readRotation(params.get("rotate")),
      };
    }

    const preset =
      PATTERN_PRESETS[Math.floor(Math.random() * PATTERN_PRESETS.length)];
    return {
      tiles: new Set(preset.tiles),
      scale: preset.scale,
      rotation: preset.rotation,
    };
  });

  // A Set keeps insertion order, so the layer chips appear in the order tiles were added
  const [selectedTiles, setSelectedTiles] = useState<Set<string>>(
    initial.tiles,
  );
  const svgRef = useRef<SVGSVGElement>(null);
  const [patternKey, setPatternKey] = useState(0);
  const [scale, setScale] = useState(initial.scale);
  const [rotation, setRotation] = useState(initial.rotation);
  // Hides the add button's tooltip while its picker is open
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  // Preview only: swaps the card to text background with background-colored tiles
  const [isInverted, setIsInverted] = useState(false);

  // The page's resolved theme ("auto" follows the system), so the toggle can name the
  // preview's actual look: inverting a light page gives a dark preview and vice versa
  const { themeMode } = useTheme();
  const [prefersDark, setPrefersDark] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event: MediaQueryListEvent) => setPrefersDark(event.matches);
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, []);
  const isPageDark =
    themeMode === "dark" || (themeMode === "auto" && prefersDark);
  const previewLook = isPageDark !== isInverted ? "dark" : "light";

  // The preset the current pattern is, if it matches one exactly (tiles, scale and rotation);
  // "" shows the select's placeholder
  const currentPreset =
    PATTERN_PRESETS.find(
      (preset) =>
        preset.scale === scale &&
        preset.rotation === rotation &&
        preset.tiles.length === selectedTiles.size &&
        preset.tiles.every((id) => selectedTiles.has(id)),
    )?.id ?? "";

  // Update URL whenever selection or settings change (defaults are left out)
  useEffect(() => {
    const params = new URLSearchParams();

    if (selectedTiles.size > 0) {
      const tileIds = Array.from(selectedTiles).sort().join(",");
      params.set("tiles", tileIds);
    }
    if (scale !== SCALE.default) params.set("scale", String(scale));
    if (rotation !== 0) params.set("rotate", String(rotation));

    const query = params.toString();
    const newUrl = query
      ? `${window.location.pathname}?${query}`
      : window.location.pathname;

    window.history.replaceState({}, "", newUrl);
  }, [selectedTiles, scale, rotation]);

  // Every tile change gets a new pattern id, so every browser repaints the fill
  const setTiles = (tiles: Set<string>) => {
    setSelectedTiles(tiles);
    setPatternKey((prev) => prev + 1);
  };

  const applyPreset = (id: string) => {
    const preset = PATTERN_PRESETS.find((item) => item.id === id);
    if (!preset) return;
    setTiles(new Set(preset.tiles));
    setScale(preset.scale);
    setRotation(preset.rotation);
  };

  // The pattern itself doesn't change here (the preview transforms around it), so no new
  // pattern id, which would also restart the transition
  const updateScale = (value: number) => setScale(value);

  const updateRotation = (value: string) => setRotation(Number(value));

  const toggleTile = (tileId: string) => {
    const next = new Set(selectedTiles);
    if (next.has(tileId)) {
      next.delete(tileId);
    } else {
      next.add(tileId);
    }
    setTiles(next);
  };

  // New tiles and rotation; scale stays as set
  const shufflePattern = () => {
    setTiles(new Set(pickRandomTiles(3)));
    setRotation(pickRandomRotation());
  };

  const clearTiles = () => setTiles(new Set());

  // Back to an empty pattern at default scale and rotation
  const isDefault =
    selectedTiles.size === 0 && scale === SCALE.default && rotation === 0;

  // Bumped on each reset to replay the icon's spin (0 = no spin on first load)
  const [resetSpin, setResetSpin] = useState(0);

  const resetPattern = () => {
    setResetSpin((n) => n + 1);
    setTiles(new Set());
    setScale(SCALE.default);
    setRotation(0);
  };

  // In library order, for drawing
  const selectedList = SVG_TILES.filter((tile) => selectedTiles.has(tile.id));
  // In the order they were added, for the layer chips
  const layerList = Array.from(selectedTiles)
    .map((id) => TILE_BY_ID.get(id))
    .filter((tile): tile is SVGTile => tile !== undefined);

  // Exported tile: the smallest seamless square for the current scale and rotation
  const exportSize = Math.round(repeatSize(scale, rotation) * 1000) / 1000;
  const exportOffsets = tileOffsets(exportSize, scale, rotation);
  const { addSnackbar } = useSnackbar();

  const serializeSVG = () => {
    if (!svgRef.current) return null;
    const svgElement = svgRef.current.cloneNode(true) as SVGSVGElement;
    svgElement.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const svgString = new XMLSerializer().serializeToString(svgElement);
    return `<?xml version="1.0" encoding="UTF-8"?>\n${svgString}`;
  };

  const copySVGToClipboard = async () => {
    const svg = serializeSVG();
    if (!svg) return;
    try {
      await navigator.clipboard.writeText(svg);
      addSnackbar("SVG copied to clipboard", 1000);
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

  const downloadSVG = () => {
    const svg = serializeSVG();
    if (!svg) return;

    const currentDateTime = new Date()
      .toISOString()
      .replace(/[^\w]/g, "")
      .slice(0, 15);

    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pattern-${currentDateTime}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const menuItems = [
    {
      icon: <ArrowDown strokeWidth={1.5} size={20} />,
      title: "Download",
      description: "Save pattern for later",
      onClick: downloadSVG,
    },
    {
      icon: <Copy strokeWidth={1.5} size={20} />,
      title: "Copy",
      description: "Paste in Figma or code",
      onClick: copySVGToClipboard,
    },
    {
      icon: <Share2 strokeWidth={1.5} size={20} />,
      title: "Share Link",
      description: "Copy URL for sharing",
      onClick: copyShareLink,
    },
  ];

  // ─── Tile picker (right panel from 1000px, popover / bottom sheet below) ───

  const pickerHeader = (
    <group data-gap="5">
      <group>
        <text
          data-weight="700"
          data-wrap="preline"
          data-text-size="medium"
          data-ellipsis=""
          data-font-type="hero"
          data-line="1"
        >
          Tiles
        </text>
      </group>
      <text data-wrap="wrap" data-opacity="40" data-length="240">
        Tap tiles to layer them. Each row goes from dense to sparse.
      </text>
    </group>
  );

  const renderCell = (id: string, key: string) => {
    const tile = TILE_BY_ID.get(id);
    if (!tile) return null;
    const on = selectedTiles.has(tile.id);
    // The original tile button: fg surface, outline when selected. A fluid square (the
    // section grid sets its width) with the 48px tile centered in it
    return (
      <group
        key={key}
        data-ratio="1:1"
        data-radius="15"
        data-align="center"
        data-justify="center"
        data-direction="column"
        data-interactive=""
        data-over-color="neutral"
        data-cursor="pointer"
        data-background="fg"
        data-border={on ? "2" : ""}
        role="button"
        tabIndex={0}
        aria-pressed={on}
        aria-label={tile.name}
        onClick={() => toggleTile(tile.id)}
        onKeyDown={(event: React.KeyboardEvent) =>
          onPressKey(event, () => toggleTile(tile.id))
        }
      >
        <group
          data-width="auto"
          data-background="adaptive-gray"
          data-interact=""
        >
          <TileThumb tile={tile} size={48} />
        </group>
      </group>
    );
  };

  const pickerMatrix = (
    <group data-direction="column" data-gap="30" data-wrap="no">
      {TILE_SECTIONS.map((section) => (
        <group key={section.title} data-direction="column" data-gap="15">
          <group
          //  data-pointer-event="none"
          //   data-index="2"
          //    data-position="sticky"
          //     data-top="0"
              >
            <text data-opacity="60">{section.title}</text>
            </group>
          {/* Fills the row with cells of at least 60px, in the section's order */}
          <group data-type="grid" data-grid-template="70" data-gap="15">
            {section.tiles.map((id) => renderCell(id, id))}
          </group>
        </group>
      ))}
    </group>
  );

  // Clear all only while there's something to clear; Done only in the popover/sheet
  // (given a close). Nothing to show gives null, so callers can drop the footer's frame too.
  // In the desktop popover the buttons take the 15 radius, as other popover buttons do
  const hasTiles = selectedTiles.size > 0;
  const renderPickerFooter = (close?: () => void, isBottomSheet?: boolean) => {
    const radius = close && !isBottomSheet ? "15" : "30";
    return hasTiles || close ? (
      <group data-wrap="no" data-gap="10" data-contain="" data-shrink="no">
        {close && (
          <Ripple>
            <group
              data-contain=""
              data-cursor="pointer"
              data-interactive=""
              data-over-color="neutral"
              data-height="45"
              data-radius={radius}
              data-space-horizontal="20"
              data-background="text"
              data-color="main-background"
              onClick={close}
              data-align="center"
              data-justify="center"
              data-weight="600"
              data-pointer-event="initial"
            >
              <text>Done</text>
            </group>
          </Ripple>
        )}

        {hasTiles && (
          <group data-width="auto">
            <Ripple>
              <group
                data-contain=""
                data-cursor="pointer"
                data-interactive=""
                data-height="45"
                data-gap="15"
                data-align="center"
                data-radius={radius}
                data-space-horizontal="20"

                data-background="adaptive-gray"
                onClick={clearTiles}
                data-width="auto"
                data-backdrop="20"
                data-pointer-event="initial"
                data-wrap="no"
              >
                <text>Clear</text>

<separator data-vertical="" data-height="15"></separator>

<group data-length="15" data-justify="center">
  <text data-weight="700">{selectedTiles.size}</text>
</group>
              </group>
            </Ripple>
          </group>
        )}
      </group>
    ) : null;
  };

  // ─── Layers row ───

  // Same frame as the layer chips, with the unselected outline; labeled while there are no tiles
  // Popover attaches its ref and click to the outer group, so the Tooltip and Ripple sit inside
  const addTrigger = (
    <group data-width="auto">
      <Tooltip content="Add tiles" delay={500} disabled={isPickerOpen}>
        <group data-width="auto">
          <Ripple>
            <group
              data-interactive=""
              data-over-color="neutral"
              data-ink-color="gray-shade-20"
              data-cursor="pointer"
              data-background="text"
              data-color="main-background"
              data-radius="50"
              data-space="10"
              data-gap="5"
              data-align="center"
              data-justify="center"
              data-wrap="no"
              data-ratio="1:1"
              data-contain=""
              aria-label="Add tiles"
            >
              <group
                data-length="50"
                data-ratio="1:1"
                data-align="center"
                data-justify="center"
                data-interact=""
              >
                <Plus />
              </group>
            </group>
          </Ripple>
        </group>
      </Tooltip>
    </group>
  );

  // Below 1000px only: from there up the right panel shows the tiles instead. The wrapper
  // carries data-adaptive, since mobile-1000 sets display: flex and would undo the grid
  const layersRow = (
    <group data-adaptive="mobile-1000" data-width="auto" data-position="center">
      <group
        data-gap="15"
        data-align="center"
        data-wrap="no"
        // data-contain=""
      >
        {/* Only with tiles: an empty strip would still take the row's gap before the add button */}
        {layerList.length > 0 && (
        <group data-width="auto" data-contain="">
          <Scroll arrows="none" wheelEnabled>
            <group data-width="auto" data-gap="15" data-wrap="no">
              {layerList.map((tile) => (
                <Tooltip key={tile.id} content="Remove" delay={500}>
                  {/* Same as a picker tile: fg surface with the outline */}
                  <group
                    data-ratio="1:1"
                    data-length="70"
                    data-interactive=""
                    data-over-color="neutral"
                    data-cursor="pointer"
                    data-background="fg"
                    data-border="inset"
                    data-radius="15"
                    data-gap="5"
                    data-align="center"
                    data-justify="center"
                    data-direction="column"
                    data-wrap="no"
                    data-animation-name="zoom-in"
                    data-animation-duration="2"
                    role="button"
                    tabIndex={0}
                    aria-label={`Remove ${tile.name}`}
                    onClick={() => toggleTile(tile.id)}
                    onKeyDown={(event: React.KeyboardEvent) =>
                      onPressKey(event, () => toggleTile(tile.id))
                    }
                  >
                    <group
                      data-width="auto"
                      data-background="adaptive-gray"
                      data-interact=""
                    >
                      <TileThumb tile={tile} size={48} />
                    </group>

                    {/* <group data-position="absolute" data-height="fit">
                <group
                  data-background="text"
                  data-color="main-background"
                  data-space="10"
                  data-position="center"
                  data-width="auto"
                  data-radius="30"
                  data-index="2"
                >
                  <Trash2 size={20} strokeWidth={1.5} />
                </group>
              </group> */}
                  </group>
                </Tooltip>
              ))}
            </group>
          </Scroll>
        </group>
)}

        {/* The picker opens from here; it stays open while picking */}
        <group data-length="70">
          {/* In the sheet the content scrolls in an inner group, not the frame, so the handle
            above the frame isn't clipped. The group gets the popover's scrollRef: a swipe
            down closes the sheet only when it's scrolled to the top, otherwise it scrolls */}
          <Popover
            placement="top"
            bottomsheet
            onOpenChange={setIsPickerOpen}
            dim={false}
            data-radius="30"
            data-scroll=""
            data-space="0"
            data-height="500"
            bottomsheetProps={{
              "data-space": "0",
              "data-direction": "column",
              "data-wrap": "no",
              // 60% of the screen, leaving the preview partly in view
              "data-height": "viewport*3/5",
              "data-scrollbar": "none",
            }}
            content={(close, isBottomSheet, scrollRef) => (
              <group
                ref={scrollRef}
                data-direction="column"
                data-length={isBottomSheet ? undefined : "400"}
                data-scroll=""
             //   data-overscroll-behavior="contain"
                data-wrap="no"
                data-height="fit"
                data-scrollbar={isBottomSheet ? "none" : undefined}
              >
                <group
                  data-direction="column"
                  data-wrap="no"
                  data-gap="30"
                  data-space="30"
                  data-space-bottom="0"
                >
                  {pickerHeader}
                  <separator data-horizontal=""></separator>
                  {pickerMatrix}
                </group>

                {/* Pinned to the bottom while the tiles scroll under it */}
                <group
                  data-pointer-event="none"
                  data-space={isBottomSheet ? "30" : "20"}
                  data-background="main-background-bottom"
                  data-shrink="no"
                  data-position="sticky"
                  data-bottom="0"
                  data-index="3"
                >
                  {renderPickerFooter(close, isBottomSheet)}
                </group>
              </group>
            )}
          >
            {addTrigger}
          </Popover>
        </group>
      </group>
      <group data-height="30"></group>
    </group>
  );

  return (
    <group data-align="start" data-wrap="no" data-height="fit" data-contain="">

      {/* main column */}
      <group
        data-scroll=""
        data-height="fit"
        data-direction="column"
        data-wrap="no"
      >
        <group
          data-position="center"
          data-max-length="800"
          data-space="adaptive-30-50"
          data-gap="30"
        >
          <group data-gap="15" data-direction="column" data-align="start">




          <group data-gap="15" data-space="15" data-direction="column" data-align="center" data-text-align="center">
              <text
                data-weight="700"
                data-wrap="balance"
                data-text-size="large"
                data-font-type="hero"
                data-line="1"
                
              >
                Build Seamless <br></br>Layered Patterns
              </text>
            <text
              data-wrap="wrap"
              data-max-length="300"
              data-line="1.3"
              data-opacity="50"
            >
                Choose any tiles you like—they'll layer together into one
                pattern.
            </text>
          </group>


            <group data-wrap="no" data-gap="10" data-align="center" data-justify="center">
            <Tooltip
              data-space="15"
              data-radius="15"
              placement="top"
              delay={500}
              content="Pick random tiles"
            >
              <group data-width="auto">
                <Ripple>
                  <group
                    data-contain=""
                    data-cursor="pointer"
                    data-interactive=""
                    data-space-vertical="15"
                    data-radius="15"
                    data-space-horizontal="20"
                    data-background="adaptive-gray"
                    onClick={shufflePattern}
                    data-width="auto"
                                              data-animation-name="appear-bottom"
                          data-animation-duration="2.5"
                  >
                    <text>Shuffle</text>
                  </group>
                </Ripple>
              </group>
            </Tooltip>

           

            <Tooltip
              data-space="15"
              data-radius="15"
              placement="top"
              delay={500}
              content="Invert preview colors"
            >
              <group data-width="auto">
                <Ripple>
                  <group
                    data-contain=""
                    data-cursor="pointer"
                    data-interactive=""
                    data-space-vertical="15"
                    data-radius="15"
                    data-space-horizontal="20"
                    data-background={isInverted ? "text" : "adaptive-gray"}
                    data-color={isInverted ? "main-background" : undefined}
                    data-width="auto"
                    role="button"
                    data-gap="15"
                    tabIndex={0}
                                              data-animation-name="appear-bottom"
                          data-animation-duration="2"
                    aria-pressed={isInverted}
                    onClick={() => setIsInverted((prev) => !prev)}
                    onKeyDown={(event: React.KeyboardEvent) =>
                      onPressKey(event, () => setIsInverted((prev) => !prev))
                    }
                  >
                    <text>Preview</text>
                    <separator data-vertical="" data-height="15"></separator>
                    <group
                      data-align="center"
                      data-justify="center"
                      data-width="auto"
                      data-wrap="no"
                    >
                      {["light", "dark"].map((look) => (
                        <text
                          key={look}
                          data-ellipsis=""
                          data-transition-prop="font-size"
                          data-duration="2"
                          data-text-size={previewLook === look ? "" : "0"}
                          aria-hidden={previewLook !== look}
                        >
                          {look === "light" ? "Light" : "Dark"}
                        </text>
                      ))}
                    </group>
                  </group>
                </Ripple>
              </group>
            </Tooltip>
          </group>

          </group>

          <separator data-horizontal="dotted" data-opacity="20"></separator>

          {/* preview */}
          <group data-space-vertical="30">
            <group
              data-length="355"
              data-radius="40"
              data-elevation="2"
              data-background="context"
              data-index="1"
              data-direction="column"
              data-position="center"
            >
              <group
                data-space="10"
                data-gap="30"
                data-radius="40"
                data-background={isInverted ? "text" : undefined}
                data-color={isInverted ? "main-background" : undefined}
              >
                <group
                  data-direction="column"
                  data-ratio="1:1"
                  data-contain=""
                  data-gap="30"
                  data-align="start"
                  data-radius="30"
                  data-border="outline-soft"
                >



      <svg
        viewBox="0 0 48 48"
        style={{ position: "absolute", width: 0, height: 0 }}
      >
        <defs>
          <pattern
            id={`combined-svg-${patternKey}`}
            width={TILE}
            height={TILE}
            patternUnits="userSpaceOnUse"
            patternContentUnits="userSpaceOnUse"
          >
            {renderTiles(selectedList)}
          </pattern>
        </defs>
      </svg>



                  {selectedTiles.size === 0 && (
                    <group
                      data-width="auto"
                      data-gap="30"
                      data-direction="column"
                      data-position="center"
                    >
                      <text
                        data-opacity="50"
                        data-length="240"
                        data-wrap="wrap"
                        data-animation-name="appear-bottom"
                        data-fill-mode="backwards"
                        data-animation-duration="3"
                        data-text-align="center"
                        data-lin="1.5"
                      >
                        Add tiles to start. They layer together into one
                        pattern.
                      </text>
                    </group>
                  )}

                  {/* Scale and rotation as a CSS transform (patternTransform can't transition),
                      turning around the card's center. The fill is 4× the card so rotating at
                      the smallest scale never shows its edges */}
                  <svg width="100%" height="100%" data-position="absolute">
                    <g
                      data-transition-prop="transform"
                      data-duration=".325"
                      data-origin="center"
                      style={{
                        transform: `rotate(${rotation}deg) scale(${scale})`,
                      }}
                    >
                      <rect
                        x="-150%"
                        y="-150%"
                        width="400%"
                        height="400%"
                        fill={`url(#combined-svg-${patternKey})`}
                      />
                    </g>
                  </svg>
                </group>
              </group>
            </group>
          </group>

          {layersRow}

          {/* actions + settings (same grid as Color Mixer) */}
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
              <ConfigSelect
                label="Preset"
                options={PRESET_OPTIONS}
                value={currentPreset}
                onSelect={applyPreset}
                placeholder="None"
                bottomsheet
              />

              <text
                data-wrap="wrap"
                data-line="1.3"
                data-opacity="60"
                data-length="280"
              >
                Pick tiles to layer, adjust scale and rotation, then export the
                tile or share a link to it.
              </text>

              <group data-width="auto" data-gap="30">
                <separator
                  data-horizontal="dotted"
                  data-opacity="20"
                ></separator>
                <group data-gap="10" data-width="auto" data-wrap="no">
                  <Popover
                    bottomsheet
                    data-space="5"
                    data-radius="20"
                    content={(closePopover, isBottomSheet) => (
                      <group
                        data-direction="column"
                        data-length={isBottomSheet ? undefined : "220"}
                        onClick={closePopover}
                        data-contain=""
                      >


                          {/* Preview commented out. The svg stays in the page, hidden,
                            because export copies it through svgRef */}
                          {/* <group data-align="center" data-justify="center">
                            <group
                              data-space={isBottomSheet ? "20" : "15"}
                              data-radius="15"
                              data-height="fit"
                              data-animation-name="appear-bottom"
                              data-fill-mode="backwards"
                              data-animation-duration="2"
                            > */}
                          <group
                            data-position="absolute"
                            data-opacity="0"
                            data-pointer-event="none"
                            aria-hidden="true"
                          >
                              {/* Copies of the combined tile, rotated and scaled, clipped to one
                                  seamless square. Plain groups instead of <pattern>, which Figma
                                  doesn't import reliably */}
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                ref={svgRef}
                                width={exportSize}
                                height={exportSize}
                                viewBox={`0 0 ${exportSize} ${exportSize}`}
                              >
                                <defs>
                                  <clipPath id="pattern-maker-tile">
                                    <rect
                                      width={exportSize}
                                      height={exportSize}
                                    />
                                  </clipPath>
                                  <clipPath id="pattern-maker-export-cell">
                                    <rect width={TILE} height={TILE} />
                                  </clipPath>
                                </defs>
                                <g clipPath="url(#pattern-maker-tile)">
                                  <g
                                    transform={`rotate(${rotation}) scale(${scale})`}
                                  >
                                    {exportOffsets.map(([i, j]) => (
                                      <g
                                        key={`${i},${j}`}
                                        transform={`translate(${i * TILE} ${j * TILE})`}
                                        clipPath="url(#pattern-maker-export-cell)"
                                      >
                                        {renderTiles(selectedList)}
                                      </g>
                                    ))}
                                  </g>
                                </g>
                              </svg>
                          </group>
                          {/* </group> */}


                        <group data-direction="column">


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
                        </group>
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
                    <group data-disabled={selectedTiles.size === 0}>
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
                          data-wrap="no"
                          data-gap="15"

                        >
                          <text
                            data-opacity={selectedTiles.size === 0 ? "30" : ""}
                          >
                            Export Pattern
                          </text>
                        </group>
                      </Ripple>
                    </group>
                  </Popover>

                  <Tooltip
                    data-space="15"
                    data-radius="15"
                    placement="top"
                    delay={500}
                    content="Clear tiles and reset scale and rotation."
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
                          onClick={resetPattern}
                          data-width="auto"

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
                label="Scale"
                start={SCALE.min}
                end={SCALE.max}
                step={SCALE.step}
                value={scale}
                onValueChange={updateScale}
                format={(value) => `${value}×`}
              />
              <ConfigSelect
                label="Rotation"
                options={ROTATIONS}
                value={String(rotation)}
                onSelect={updateRotation}
                bottomsheet
              />
            </group>
          </group>
        </group>
      </group>

      {/* right panel from 1000px (same frame as Path Builder's) */}
      <group
        data-height="fit"
        data-wrap="no"
        data-length="320"
        data-shrink="no"
        data-adaptive="desktop-1000"
        data-animation-name="appear-right"
        data-animation-duration="2.25"
      >
        <group data-space-vertical="30" data-width="auto">
          <separator data-vertical="" data-height="fit"></separator>
        </group>
        <group
          data-direction="column"
          data-height="fit"
          data-scroll=""
          data-wrap="no"
          
          data-space-vertical="30"
        //  data-gap="30"
        >

<group data-direction="column" data-space="30" data-gap="30">
            {pickerHeader}
          {pickerMatrix}

</group>
          {hasTiles && (
            <>
<group data-space-horizontal="30"><separator data-horizontal=""></separator></group>
              



            <group
              data-position="sticky"
              data-space="30"
              data-bottom="-30"
              data-index="3"
            >
              <group
                data-position="absolute"
                data-bottom="0"
                data-left="0"
                data-background="main-background-bottom"
                data-pointer-event="none"
                data-height="200"
              ></group>

              {renderPickerFooter()}
            </group>


            </>
          )}
        </group>
      </group>
    </group>
  );
};

export default PatternMaker;
