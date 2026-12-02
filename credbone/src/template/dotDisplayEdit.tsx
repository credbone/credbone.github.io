import {
  ArrowDown,
  Eraser,
  Grid3x3,
  Pencil,
} from "lucide-react";
import React, {
  useState,
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useDotSprings } from "./useDotSprings";
import { useSnackbar } from "../components/snackbar/SnackbarContainer";
import Ripple from "../components/Ripple";
import Tooltip from "../components/tooltip";

import { IconEase, IconSplit } from "../components/icon/credIcons";
import { useModal } from "../components/Modal";

// Cursor size definitions
// small = r:2, suffix ".2" | default = r:4, no suffix | large = r:6, suffix ".3"
export type CursorSize = "small" | "default" | "large";

const CURSOR_SIZE_CONFIG: Record<
  CursorSize,
  { r: number; suffix: string | null; label: string; dotSize: number }
> = {
  small: { r: 2, suffix: ".2", label: "S", dotSize: 2 },
  default: { r: 4, suffix: null, label: "M", dotSize: 4 },
  large: { r: 6, suffix: ".3", label: "L", dotSize: 6 },
};

// Grid cell size in SVG units (viewBox is 160 = 16 cells)
const CELL = 10;

// Encoded dot: index (default) or "index.2" / "index.3" (sized)
export type EncodedDot = { index: number; size: CursorSize };

const encodeDot = (dot: EncodedDot): string => {
  const suffix = CURSOR_SIZE_CONFIG[dot.size].suffix;
  return suffix ? `${dot.index}${suffix}` : `${dot.index}`;
};

const decodeDot = (raw: string): EncodedDot => {
  if (raw.includes(".2")) return { index: parseInt(raw), size: "small" };
  if (raw.includes(".3")) return { index: parseInt(raw), size: "large" };
  return { index: parseInt(raw), size: "default" };
};

interface DotDisplayEditProps {
  predefinedActiveIndexes?: Set<number>;
  // Pass the raw encoded string (e.g. "115.2, 131.2, 102.3, 71") to preserve sizes on load
  predefinedEncodedDots?: string;
  onNewIcon?: () => void;
  onStartEdit?: () => void;
  // Reports the live dot map so the parent can render its own preview
  onDotsChange?: (dots: Map<number, EncodedDot>) => void;
  // Settings from the page's "…" menu (DotEditorMenu)
  showGuides?: boolean;
  // Mirror every stroke across the vertical centre axis (between cols 7 and 8)
  isSymmetry?: boolean;
  // Drawing animation (dot springs)
  isAnimated?: boolean;
  // Pencil/eraser and dot size, from the page's DotToolControls
  isEraserActive?: boolean;
  cursorSize?: CursorSize;
  // Called with false when New clears the icon (back to the pencil)
  onEraserChange?: (isEraserActive: boolean) => void;
}

// Actions the page's toolbar runs on the editor (New, Export and the "…" menu live there)
export interface DotDisplayEditHandle {
  newIcon: () => void;
  downloadSVG: () => void;
  copySVG: () => void;
  copyRawData: () => void;
  openImport: () => void;
}

const DotDisplayEdit = forwardRef<DotDisplayEditHandle, DotDisplayEditProps>(({
  predefinedActiveIndexes,
  predefinedEncodedDots,
  onNewIcon,
  onStartEdit,
  onDotsChange,
  showGuides = true,
  isSymmetry = false,
  isAnimated = true,
  isEraserActive = false,
  cursorSize = "default",
  onEraserChange,
}, ref) => {
  // Map of index -> EncodedDot (stores size per dot)
  const [activeDots, setActiveDots] = useState<Map<number, EncodedDot>>(() => {
    // Encoded string takes priority — preserves size suffixes
    if (predefinedEncodedDots) {
      const dots = predefinedEncodedDots
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map(decodeDot);
      return new Map(dots.map((d) => [d.index, d]));
    }
    // Fallback: plain Set<number>, all default size
    if (predefinedActiveIndexes) {
      return new Map(
        Array.from(predefinedActiveIndexes).map((i) => [
          i,
          { index: i, size: "default" as CursorSize },
        ]),
      );
    }
    return new Map();
  });

  useEffect(() => {
    onDotsChange?.(activeDots);
  }, [activeDots, onDotsChange]);

  // Pencil/eraser and dot size come from the page (DotToolControls)

  const rows = 16;
  const cols = 16;

  const paintDot = (
    index: number,
    dots: Map<number, EncodedDot>,
    size: CursorSize,
  ): Map<number, EncodedDot> => {
    const next = new Map(dots);
    next.set(index, { index, size });
    return next;
  };

  const eraseDot = (
    index: number,
    dots: Map<number, EncodedDot>,
  ): Map<number, EncodedDot> => {
    const next = new Map(dots);
    next.delete(index);
    return next;
  };

  // Guides, symmetry and animation are set from the page's toolbar menu

  const mirrorOf = (index: number) =>
    Math.floor(index / cols) * cols + (cols - 1 - (index % cols));

  // ---- Drawing: one pointer handler for mouse, touch and pen ----
  // dotsRef mirrors the dot map synchronously so a fast stroke never reads stale state.
  const dotsRef = useRef(activeDots);
  dotsRef.current = activeDots;

  const svgRef = useRef<SVGSVGElement>(null);
  const springs = useDotSprings(
    rows * cols,
    cols,
    CELL,
    (i) => dotsRef.current.get(i)?.size,
    isAnimated,
  );

  // Pencil strokes always paint; eraser strokes always erase.
  // `toggle`: a pencil press on a same-size dot removes it, but only as a direct click —
  // it's applied on release, and cancelled if the pointer moves to another cell.
  const strokeRef = useRef<{
    mode: "paint" | "erase";
    last: number;
    toggle: number;
  } | null>(null);

  const cellFromPointer = (e: React.PointerEvent) => {
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return -1;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      ctm.inverse(),
    );
    const col = Math.floor(pt.x / CELL);
    const row = Math.floor(pt.y / CELL);
    if (col < 0 || col >= cols || row < 0 || row >= rows) return -1;
    return row * cols + col;
  };

  // Returns true when the cell actually changed
  const applyOne = (
    index: number,
    mode: "paint" | "erase",
    dir?: { x: number; y: number },
  ) => {
    const existing = dotsRef.current.get(index);
    if (mode === "erase") {
      if (!existing) return false;
      dotsRef.current = eraseDot(index, dotsRef.current);
      springs.erase(index);
    } else {
      if (existing && existing.size === cursorSize) return false;
      dotsRef.current = paintDot(index, dotsRef.current, cursorSize);
      springs.pop(index, dir);
    }
    return true;
  };

  const applyCell = (
    index: number,
    mode: "paint" | "erase",
    dir?: { x: number; y: number },
  ) => {
    let changed = applyOne(index, mode, dir);
    if (isSymmetry) {
      // The mirrored wave pushes the mirrored way
      const mirrorDir = dir && { x: -dir.x, y: dir.y };
      changed = applyOne(mirrorOf(index), mode, mirrorDir) || changed;
    }
    if (changed) setActiveDots(dotsRef.current);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const index = cellFromPointer(e);
    if (index < 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const existing = dotsRef.current.get(index);
    const mode = isEraserActive ? "erase" : "paint";
    const isToggle = !isEraserActive && existing?.size === cursorSize;
    strokeRef.current = { mode, last: index, toggle: isToggle ? index : -1 };
    onStartEdit?.();
    if (!isToggle) applyCell(index, mode);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const index = cellFromPointer(e);
    if (e.pointerType !== "touch") {
      springs.hover(index, isSymmetry && index >= 0 ? mirrorOf(index) : -1);
    }

    const stroke = strokeRef.current;
    if (!stroke || index < 0 || index === stroke.last) return;
    stroke.toggle = -1; // it's a swipe now, not a click

    // Walk every cell between the last one and this one so fast strokes leave no gaps
    let c = stroke.last % cols;
    let r = Math.floor(stroke.last / cols);
    const c1 = index % cols;
    const r1 = Math.floor(index / cols);
    const len = Math.hypot(c1 - c, r1 - r);
    const dir = { x: (c1 - c) / len, y: (r1 - r) / len };
    const dc = Math.abs(c1 - c);
    const dr = -Math.abs(r1 - r);
    const sc = c < c1 ? 1 : -1;
    const sr = r < r1 ? 1 : -1;
    let err = dc + dr;
    while (c !== c1 || r !== r1) {
      const e2 = 2 * err;
      if (e2 >= dr) {
        err += dr;
        c += sc;
      }
      if (e2 <= dc) {
        err += dc;
        r += sr;
      }
      applyCell(r * cols + c, stroke.mode, dir);
    }
    stroke.last = index;
  };

  const handlePointerEnd = (e: React.PointerEvent<SVGSVGElement>) => {
    const stroke = strokeRef.current;
    strokeRef.current = null;
    if (e.type === "pointerup" && stroke && stroke.toggle >= 0) {
      applyCell(stroke.toggle, "erase");
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleClear = () => {
    setActiveDots(new Map());
    onEraserChange?.(false);
    onNewIcon?.();
  };

  const { addSnackbar } = useSnackbar();

  const getRawData = () =>
    Array.from(activeDots.values()).map(encodeDot).join(", ");

  const copyRawData = async () => {
    try {
      await navigator.clipboard.writeText(getRawData());
      addSnackbar("Raw data copied to clipboard", 1000);
    } catch {
      addSnackbar("Failed to copy raw data", 1000);
    }
  };

  const buildSVGContent = () => `
    <svg width="160" height="160" viewBox="0 0 160 160" fill="currentcolor" xmlns="http://www.w3.org/2000/svg">
      ${Array.from(activeDots.values())
        .map((dot) => {
          const x = (dot.index % cols) * 10 + 5;
          const y = Math.floor(dot.index / cols) * 10 + 5;
          const r = CURSOR_SIZE_CONFIG[dot.size].r;
          return `<circle cx="${x}" cy="${y}" r="${r}"/>`;
        })
        .join("\n")}
    </svg>
  `;

  const exportSVG = () => {
    const currentDateTime = new Date()
      .toISOString()
      .replace(/[^\w]/g, "")
      .slice(0, 15);
    const blob = new Blob([buildSVGContent()], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dots-${currentDateTime}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copySVGToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(buildSVGContent());
      addSnackbar("SVG copied to clipboard", 1000);
    } catch {
      addSnackbar("Failed to copy", 1000);
    }
  };

  useEffect(() => {
    // Encoded string takes priority — preserves size suffixes
    if (predefinedEncodedDots) {
      const dots = predefinedEncodedDots
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map(decodeDot);
      setActiveDots(new Map(dots.map((d) => [d.index, d])));
    } else if (predefinedActiveIndexes) {
      setActiveDots(
        new Map(
          Array.from(predefinedActiveIndexes).map((i) => [
            i,
            { index: i, size: "default" as CursorSize },
          ]),
        ),
      );
    }
  }, [predefinedActiveIndexes, predefinedEncodedDots]);

  const { openModal, closeModal } = useModal(); // Use the modal hook to control modal behavior

  const handleImport = (): boolean => {
    const textarea = document.getElementById(
      "import-textarea",
    ) as HTMLTextAreaElement;
    const raw = textarea?.value.trim();
    if (!raw) {
      addSnackbar("Nothing to import", 1000);
      return false;
    }
    const dots = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map(decodeDot)
      .filter((d) => !isNaN(d.index) && d.index >= 0 && d.index <= 255);
    if (!dots.length) {
      addSnackbar("No valid dots found", 1000);
      return false;
    }
    setActiveDots(new Map(dots.map((d) => [d.index, d])));
    onStartEdit?.();

    const dotsMap = new Map(dots.map((d) => [d.index, d]));
    setActiveDots(dotsMap);
    addSnackbar(
      `${dotsMap.size} dot${dotsMap.size === 1 ? "" : "s"} imported`,
      1000,
    );

    return true;
  };

  const ImportContent = (
    <group
      data-direction="column"
      data-align="start"
      data-scroll=""
      data-wrap="no"
      data-margin="auto"
      data-length="300"
      data-max-height="fit"
    >
      <group
        data-direction="column"
        data-align="start"
        // data-width="auto"
        data-margin="auto"
        data-scroll=""
        data-scrollbar="none"
        data-max-height="fit"
        data-wrap="no"
      >
        <label data-type="group" data-direction="column" data-wrap="no">
          <group data-gap="10" data-space="30">
            <group>
              <text
                data-weight="700"
                data-wrap="preline"
                data-text-size="medium"
                data-ellipsis=""
                data-font-type="hero"
                data-line="1"
              >
                Import Raw Data
              </text>
            </group>
            <text data-wrap="wrap" data-max-length="200" data-opacity="40">
              Paste your previously copied matrix data
            </text>
          </group>
          <group data-space-horizontal="30">
            <separator data-horizontal="dotted" data-opacity="20"></separator>
          </group>
          <group data-direction="column" data-align="start">
            <textarea
              autoFocus
              data-name="input-reset"
              data-space="30"
              data-length="fit"
              data-height="content"
              data-min-height="200"
              maxLength={2048}
              id="import-textarea"
              rows={8}
              placeholder="115.2, 131, 102.3 ..."
            />
          </group>
        </label>

        <group
          data-shrink="no"
          data-position="sticky"
          data-bottom="0"
          data-index="3"
          data-direction="column"
        >
          <group
            data-position="absolute"
            data-background="context-bottom"
            data-pointer-event="none"
            data-top="-100%"
            data-height="fit"
          ></group>
          <group data-space="15" data-gap="10" data-wrap="no" data-background="context">
            <Ripple>
              <group
                data-ink-color="neutral"
                data-contain=""
                data-align="center"
                data-justify="center"
                data-interactive=""
                data-space="15"
                data-radius="30"
                data-cursor="pointer"
                data-over-color="neutral"
                data-background="adaptive-gray"
                data-animation-name="appear-bottom"
                data-fill-mode="backwards"
                data-animation-duration="2.25"
                onClick={() => {
                  closeModal("modal-import");
                }}
              >
                <text data-ellipsis="">Cancel</text>
              </group>
            </Ripple>
            <Ripple>
              <group
                data-ink-color="neutral"
                data-contain=""
                data-align="center"
                data-justify="center"
                data-interactive=""
                data-space="15"
                data-radius="30"
                data-cursor="pointer"
                data-background="text"
                data-color="main-background"
                data-animation-name="appear-bottom"
                data-fill-mode="backwards"
                data-animation-duration="2.75"
                onClick={() => {
                  handleImport();
                  closeModal("modal-import");
                }}
              >
                <text data-ellipsis="">Apply</text>
              </group>
            </Ripple>
          </group>
        </group>
      </group>
    </group>
  );

  const openImport = () => {
    openModal({
      id: "modal-import",
      title: "Import Raw Data",
      content: ImportContent,
      hasHeader: false,
      hasToolbar: false,

      customAttributes: {
      //  "data-radius": "25",
        "data-animation-name": "appear-bottom",
        "data-animation-duration": "1.75",
        "data-fill-mode": "backwards",
        "data-max-height": "fit",
      },
    });
  };

  // No deps: rebuilt each render, so the toolbar always runs against the current dots
  useImperativeHandle(ref, () => ({
    newIcon: handleClear,
    downloadSVG: exportSVG,
    copySVG: copySVGToClipboard,
    copyRawData,
    openImport,
  }));

  return (
    <>
      <group
        data-width="auto"
        data-contain=""
        data-index="2"
        data-margin="auto"
        // data-background="context"
        // data-elevation="2"
        // data-radius="60"
      >
        <group
          data-direction="column"
          data-gap="30"
          data-align="center"
          data-justify="space-between"
      
        >
          <group
            data-space="40"
            data-width="auto"
            data-justify="center"
            data-animation-name="appear-bottom"
            data-fill-mode="backwards"
            data-animation-duration="2.25"
          >
            <svg
              data-contain="visible"
              ref={svgRef}
              width="100%"
              height="100%"
              data-length="300"
              viewBox="0 0 160 160"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onPointerLeave={() => springs.hover(-1)}
              style={{ touchAction: "none" }}
            >
              <g
                data-hide={showGuides ? undefined : "true"}
                opacity={0.15}
                stroke="currentColor"
                fill="none"
              >
                <circle
                  cx="80"
                  cy="80"
                  data-duration=".225"
                  r={showGuides ? 50 : 40}
                  vectorEffect="non-scaling-stroke"
                />
                <circle
                  cx="80"
                  cy="80"
                  data-duration=".175"
                  r={showGuides ? 90 : 40}
                  vectorEffect="non-scaling-stroke"
                />

                <line
                  x1="130"
                  x2="130"
                  y2="170"
                  y1="-10"
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1="80"
                  x2="80"
                  y2="170"
                  y1="-10"
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1="30"
                  x2="30"
                  y2="170"
                  y1="-10"
                  vectorEffect="non-scaling-stroke"
                />

                <line
                  x1="170"
                  y1="80"
                  x2="-10"
                  y2="80"
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1="170"
                  y1="30"
                  x2="-10"
                  y2="30"
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1="170"
                  y1="130"
                  x2="-10"
                  y2="130"
                  vectorEffect="non-scaling-stroke"
                />
              </g>

              {Array.from({ length: rows * cols }).map((_, index) => {
                const x = (index % cols) * CELL + CELL / 2;
                const y = Math.floor(index / cols) * CELL + CELL / 2;
                const dot = activeDots.get(index);

                return (
                  <Dot
                    key={index}
                    x={x}
                    y={y}
                    active={!!dot}
                    r={dot ? CURSOR_SIZE_CONFIG[dot.size].r : 4}
                    circleRef={springs.refs[index]}
                  />
                );
              })}

              {/* Symmetry axis: two half-lines that draw outward from the centre */}
              <g
                data-color="red"
                stroke="currentColor"
                strokeWidth={0.6}
                opacity={isSymmetry ? 0.6 : 0}
                pointerEvents="none"
                data-duration=".225"
              >
                {[-10, 170].map((end) => (
                  <line
                    key={end}
                    x1="80"
                    y1="80"
                    x2="80"
                    y2={end}
                    strokeDasharray="100"
                    strokeDashoffset={isSymmetry ? 0 : 100}
                    data-duration=".225"
                  />
                ))}
              </g>
            </svg>
          </group>

        </group>
      </group>
    </>
  );
});

DotDisplayEdit.displayName = "DotDisplayEdit";

// Purely visual: input is handled once on the <svg>, motion is written by useDotSprings
// through circleRef (React never sets `transform`, so the two don't fight).
const Dot = React.memo<{
  x: number;
  y: number;
  active: boolean;
  r: number;
  circleRef: (el: SVGCircleElement | null) => void;
}>(({ x, y, active, r, circleRef }) => (
  <circle
    ref={circleRef}
    opacity={active ? "1" : ".1"}
    cx={x}
    cy={y}
    r={active ? r : "3"}
    fill="currentcolor"
    pointerEvents="none"
  />
));

// The editor's "…" menu content (Guides, Symmetry, Animation, Import). The page shows it
// from its toolbar; the settings live on the page and are passed to the editor as props
export interface DotEditorMenuProps {
  showGuides: boolean;
  isSymmetry: boolean;
  isAnimated: boolean;
  onToggleGuides: () => void;
  onToggleSymmetry: () => void;
  onToggleAnimated: () => void;
  onImport: () => void;
  closePopover: () => void;
  isBottomSheet: boolean;
}

export const DotEditorMenu: React.FC<DotEditorMenuProps> = ({
  showGuides,
  isSymmetry,
  isAnimated,
  onToggleGuides,
  onToggleSymmetry,
  onToggleAnimated,
  onImport,
  closePopover,
  isBottomSheet,
}) => (
  <group>
  <Ripple>
    <group
      data-animation-name="appear-bottom"
      data-fill-mode="backwards"
      data-animation-duration="3"
      data-wrap="no"
      data-contain=""
      data-space={isBottomSheet ? "20" : "15"}
      data-radius="15"
      onClick={onToggleGuides}
      data-interactive=""
      data-over-color="neutral"
      data-cursor="pointer"
      data-align="center"
      data-name="autoseparation"
    >
      <group data-wrap="no" data-gap="15" data-align="center">
        <group
          data-length="20"
          data-opacity="30"
          data-interact=""
        >
          <Grid3x3 strokeWidth={1.5} size={20} />
        </group>

        <group>
          <text data-ellipsis="" data-opacity="40">
            Guides
          </text>
        </group>
        <separator
          data-vertical=""
          data-height="fit"
        ></separator>
        <group
          data-align="center"
          data-justify="center"
          data-width="auto"
          data-wrap="no"
        >
          <text
            data-ellipsis=""
            data-transition-prop="font-size"
            data-duration="2"
            data-text-size={showGuides ? "" : "0"}
          >
            Hide
          </text>
          <text
            data-ellipsis=""
            data-transition-prop="font-size"
            data-duration="2"
            data-text-size={!showGuides ? "" : "0"}
          >
            Show
          </text>
        </group>
      </group>
    </group>
  </Ripple>

  <Ripple>
    <group
      data-animation-name="appear-bottom"
      data-fill-mode="backwards"
      data-animation-duration="2.75"
      data-wrap="no"
      data-contain=""
      data-space={isBottomSheet ? "20" : "15"}
      data-radius="15"
      onClick={onToggleSymmetry}
      data-interactive=""
      data-over-color="neutral"
      data-cursor="pointer"
      data-align="center"
    >
      <group data-wrap="no" data-gap="15" data-align="center">
        <group
          data-length="20"
          data-opacity="30"
          data-interact=""
        >
          <IconSplit stroke={1.5} size={20} />
        </group>

        <group>
          <text data-ellipsis="" data-opacity="40">
            Symmetry
          </text>
        </group>
        <separator
          data-vertical=""
          data-height="fit"
        ></separator>
        <group
          data-align="center"
          data-justify="center"
          data-width="auto"
          data-wrap="no"
        >
          <text
            data-ellipsis=""
            data-transition-prop="font-size"
            data-duration="2"
            data-text-size={isSymmetry ? "" : "0"}
          >
            On
          </text>
          <text
            data-ellipsis=""
            data-transition-prop="font-size"
            data-duration="2"
            data-text-size={!isSymmetry ? "" : "0"}
          >
            Off
          </text>
        </group>
      </group>
    </group>
  </Ripple>

  <Ripple>
    <group
      data-animation-name="appear-bottom"
      data-fill-mode="backwards"
      data-animation-duration="2.5"
      data-wrap="no"
      data-contain=""
      data-space={isBottomSheet ? "20" : "15"}
      data-radius="15"
      onClick={onToggleAnimated}
      data-interactive=""
      data-over-color="neutral"
      data-cursor="pointer"
      data-align="center"

        data-name="autoseparation"
    >
      <group data-wrap="no" data-gap="15" data-align="center" >
        <group
          data-length="20"
          data-opacity="30"
          data-interact=""
        >
          <IconEase stroke={1.5} size={20} />
        </group>

        <group>
          <text data-ellipsis="" data-opacity="40">
            Animation
          </text>
        </group>
        <separator
          data-vertical=""
          data-height="fit"
        ></separator>
        <group
          data-align="center"
          data-justify="center"
          data-width="auto"
          data-wrap="no"
        >
          <text
            data-ellipsis=""
            data-transition-prop="font-size"
            data-duration="2"
            data-text-size={isAnimated ? "" : "0"}
          >
            On
          </text>
          <text
            data-ellipsis=""
            data-transition-prop="font-size"
            data-duration="2"
            data-text-size={!isAnimated ? "" : "0"}
          >
            Off
          </text>
        </group>
      </group>
    </group>
  </Ripple>

  <Ripple>
    <group
      data-animation-name="appear-bottom"
      data-fill-mode="backwards"
      data-animation-duration="2.25"
      data-direction="column"
      data-contain=""
      data-radius="15"
      data-interactive=""
      data-over-color="neutral"
      data-cursor="pointer"
      data-align="center"
      data-name="autoseparation"
      onClick={() => {
        closePopover();
        onImport();
      }}
    >
      <separator
        data-horizontal=""
        data-opacity="5"
      ></separator>
      <group
        data-wrap="no"
        data-space={isBottomSheet ? "20" : "15"}
        data-gap="15"
        data-align="center"
      >
        <group
          data-length="20"
          data-opacity="30"
          data-interact=""
        >
          <ArrowDown strokeWidth={1.5} size={20} />
        </group>

        <group>
          <text data-ellipsis="">Import</text>
        </group>
      </group>
    </group>
  </Ripple>

  </group>
);

// Tool controls row: pencil/eraser + cursor size selector. The page places it (above the
// editor) and owns the state, passing it to DotDisplayEdit as props
export interface DotToolControlsProps {
  isEraserActive: boolean;
  cursorSize: CursorSize;
  onPencil: () => void;
  onEraser: () => void;
  // Picking a size also switches back to the pencil
  onSize: (size: CursorSize) => void;
}

export const DotToolControls: React.FC<DotToolControlsProps> = ({
  isEraserActive,
  cursorSize,
  onPencil,
  onEraser,
  onSize,
}) => (
  <group

    data-align="center"
    data-wrap="no"
    // data-width="auto"
    data-gap="15"
  >
    {/* Pencil / Eraser pill: SimplePaint's brush-type pill (gray pill, the active tool
        filled with the text color and a little wider) */}
    <group
      data-shrink="no"
      data-background="adaptive-gray"
      data-radius="30"
      data-space="5"
      data-wrap="no"
      data-width="auto"
      data-contain=""
      data-animation-name="appear-bottom"
      data-fill-mode="backwards"
      data-animation-duration="2"
    >
      {[
        { key: "pencil", label: "Pencil", isActive: !isEraserActive, onClick: onPencil,
          icon: <Pencil size={20} strokeWidth={1.5} /> },
        { key: "eraser", label: "Eraser", isActive: isEraserActive, onClick: onEraser,
          icon: <Eraser size={20} strokeWidth={1.5} /> },
      ].map((tool) => (
        <Tooltip key={tool.key} content={tool.label} delay={300} motion="zoom">
          <group data-width="auto">
            <Ripple>
              <group
                data-ink-color="neutral"
                data-over-color="neutral"
                onClick={tool.onClick}
                data-cursor="pointer"
                data-width="auto"
                data-contain=""
                data-interactive=""
                data-radius="30"
                data-space="15"
                data-duration="2.25"
                data-transition-prop="padding"
                data-space-horizontal={tool.isActive ? "20" : ""}
                data-height="40"
                data-wrap="no"
                data-align="center"
                data-background={tool.isActive ? "text" : ""}
                data-color={tool.isActive ? "main-background" : ""}
              >
                {tool.icon}
              </group>
            </Ripple>
          </group>
        </Tooltip>
      ))}
    </group>

<group></group>
    {/* Cursor size selector pill — S / M / L */}

    <group data-width="auto" data-wrap="no">
      <group data-align="center" data-wrap="no">
        {(["small", "default", "large"] as CursorSize[]).map(
          (size, index) => {
            const cfg = CURSOR_SIZE_CONFIG[size];
            const isActive = cursorSize === size;
            return (

              <Ripple key={size}>
                              <group
                              data-contain=""
                              data-ink-color="neutral-light"
                data-animation-name="appear-bottom"
                data-fill-mode="backwards"
                data-animation-duration={4 - index * 0.5}
                key={size}
                data-space="10"
                data-align="center"
                data-justify="center"
                data-border={isActive ? "" : "none"}
                data-duration=".225"
                data-transition-prop="padding"
                data-width="auto"
                data-interactive=""
                data-over-color="neutral"
                data-radius="30"
                data-cursor="pointer"
                data-wrap="no"
                onClick={() => onSize(size)}
              >
                <group data-interact="">
                  <svg width="20" height="20" viewBox={`0 0 16 16`}>
                    <circle
                      cx="8"
                      cy="8"
                      r={cfg.r}
                      fill="currentcolor"
                    />
                  </svg>
                </group>
              </group>
              </Ripple>

            );
          },
        )}
      </group>
    </group>
  </group>
);

export default DotDisplayEdit;
