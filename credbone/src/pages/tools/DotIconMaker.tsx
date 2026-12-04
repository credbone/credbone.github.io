import React, { useCallback, useEffect, useRef, useState } from "react";
import DotDisplay from "../../template/dotDisplay";
import DotDisplayEdit, {
  CursorSize,
  DotDisplayEditHandle,
  DotEditorMenu,
  DotToolControls,
  EncodedDot,
} from "../../template/dotDisplayEdit";
import { useSnackbar } from "../../components/snackbar/SnackbarContainer";
import MenuItem from "../../components/MenuItem";
import Ripple from "../../components/Ripple";
import Tooltip from "../../components/tooltip";

import { arrow, gear, mail, moon, sun } from "../tools/dotIcon";
import Scroll from "../../components/scroll";
import Popover from "../../components/popover";
import { SheetCloseButton } from "./PathBuilder/Panel";
import FloatingPip from "../../components/FloatingPip";
import { ArrowDown, ArrowDownToLine, Copy, Ellipsis, Plus, X } from "lucide-react";
import {
  IconEye,
  IconEyeOff,
  IconFolder,

} from "../../components/icon/credIcons";


// Convert a float-encoded Set<number> to the raw string format ("115.2, 131.2, 71, ...")
// so the editor can decode sizes correctly via predefinedEncodedDots
const encodeSet = (set: Set<number>): string => Array.from(set).join(", ");

function DotIconMaker() {
  const buttonData = [
    { label: "Arrow", set: arrow },
    { label: "Sun", set: sun },
    { label: "Gear", set: gear },
    { label: "Moon", set: moon },
    { label: "Envelope", set: mail },
  ];

  const [encodedDots, setEncodedDots] = useState<string>(
    encodeSet(buttonData[0].set),
  );
  const [selected, setSelected] = useState<number>(0); // Default selected is the first button (index 0)
  const [activeDots, setActiveDots] = useState<Map<number, EncodedDot>>(
    new Map(),
  );
  const [isInverted, setIsInverted] = useState(true);
  const toggleInvert = () => setIsInverted((prev) => !prev);

  const handleNewIcon = () => {
    setSelected(-1);
  };

  const handleStartEdit = () => {
    setSelected(-1);
  };

  const handleClick = (index: number, set: Set<number>) => {
    setSelected(index);
    setEncodedDots(""); // force reset so same icon re-triggers useEffect
    setTimeout(() => setEncodedDots(encodeSet(set)), 0);
  };

  // New, Export and "…" live in the toolbar and run on the editor through this handle
  const editorRef = useRef<DotDisplayEditHandle>(null);

  // Which toolbar popover is open (its tooltip is off meanwhile)
  const [toolbarOpen, setToolbarOpen] = useState<
    "export" | "presets" | "menu" | null
  >(null);

  // Floating preview card, shown or hidden from its toolbar button. The choice is saved
  // only when the button is pressed; until then it's off on phones (up to 600px, where
  // the card covers more of the canvas) and on everywhere else
  const [showPreview, setShowPreview] = useState(() => {
    try {
      const saved = localStorage.getItem("dotEditor_preview");
      if (saved === "on" || saved === "off") return saved === "on";
    } catch {
      // storage unavailable: use the default
    }
    return !window.matchMedia("(max-width: 600px)").matches;
  });
  const togglePreview = () => {
    const next = !showPreview;
    setShowPreview(next);
    try {
      localStorage.setItem("dotEditor_preview", next ? "on" : "off");
    } catch {
      // storage unavailable: keep the in-memory value
    }
  };

  // Editor settings, set from the toolbar's "…" menu
  const { addSnackbar } = useSnackbar();
  // Setting toggled: the snackbar demo's Rich message (name at 60%, value bold). Each
  // setting has its own source, so a new message replaces that setting's last one
  const notifySetting = (setting: string, isOn: boolean, source: string) =>
    addSnackbar(
      <text>
        <text data-opacity="60">{setting} </text>
        <text data-weight="700">{isOn ? "On" : "Off"}</text>
      </text>,
      1000,
      source,
      true,
    );

  // Drawing tool and dot size (DotToolControls above the editor)
  const [isEraserActive, setIsEraserActive] = useState(false);
  const [cursorSize, setCursorSize] = useState<CursorSize>("default");

  const [showGuides, setShowGuides] = useState(true);
  const [isSymmetry, setIsSymmetry] = useState(false);
  const toggleSymmetry = () => {
    const next = !isSymmetry;
    setIsSymmetry(next);
    notifySetting("Symmetry", next, "dot-symmetry");
  };
  // Drawing animation (dot springs). Saved only when toggled; until then it's on
  const [isAnimated, setIsAnimated] = useState(() => {
    try {
      return localStorage.getItem("dotEditor_animation") !== "off";
    } catch {
      return true;
    }
  });
  const toggleAnimated = () => {
    const next = !isAnimated;
    setIsAnimated(next);
    notifySetting("Animation", next, "dot-animation");
    try {
      localStorage.setItem("dotEditor_animation", next ? "on" : "off");
    } catch {
      // storage unavailable: keep the in-memory value
    }
  };

  const presetsTitle = "Pre-designed";
  const presetsSummary = "Choose one to view and customize";

  // The pre-designed strip lives in the toolbar's popover and only mounts while it's open,
  // so it's a callback ref kept in state: the effects below re-run when it appears
  const [popoverGrid, setPopoverGrid] = useState<HTMLDivElement | null>(null);

  const [indicatorStyle, setIndicatorStyle] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
  });

  // Grid indicator: tracks full tile position relative to the grid container
  const updateGridIndicator = useCallback(() => {
    const container = popoverGrid;
    if (!container) return;

    if (selected < 0) {
      setIndicatorStyle({ left: 0, top: 0, width: 0, height: 0 });
      return;
    }

    const selectedEl = container.children[selected] as HTMLElement;
    if (!selectedEl) return;

    // The grid is the scroll container (and position: relative), so the
    // indicator lives in content coordinates: offsets stay correct at any scroll
    setIndicatorStyle({
      left: selectedEl.offsetLeft,
      top: selectedEl.offsetTop,
      width: selectedEl.offsetWidth,
      height: selectedEl.offsetHeight,
    });
  }, [selected, popoverGrid]);

  // Fire grid indicator on selection change
  useEffect(() => {
    updateGridIndicator();
  }, [selected, updateGridIndicator]);

  // Scroll the selected tile into the center of the strip
  useEffect(() => {
    const container = popoverGrid;
    if (!container || selected < 0) return;
    const selectedEl = container.children[selected] as HTMLElement;
    if (!selectedEl) return;

    container.scrollTo({
      left:
        selectedEl.offsetLeft -
        (container.clientWidth - selectedEl.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [selected, popoverGrid]);

  // Fire on resize
  useEffect(() => {
    if (!popoverGrid) return;
    const ro = new ResizeObserver(() => {
      updateGridIndicator();
    });
    ro.observe(popoverGrid);

    return () => ro.disconnect();
  }, [updateGridIndicator, popoverGrid]);

  // Toolbar icon button, with its tooltip (off while its popover is open).
  // Optional text label shows beside the icon on desktop
  const renderToolbarButton = (
    title: string,
    icon: React.ReactNode,
    tooltipDisabled = false,
    onClick?: () => void,
    text?: React.ReactNode,
  ) => (
    <group data-width="auto">
      <Tooltip
        content={title}
        delay={300}
        motion="zoom"
        disabled={tooltipDisabled}
      >
        <group data-width="auto">
          <Ripple>
            <group
              data-width="auto"
              data-interactive=""
              data-ink-color="neutral"
              data-over-color="neutral"
              data-cursor="pointer"
              data-contain=""
              data-space-horizontal="15"
              data-radius="15"
              data-height="45"
              data-align="center"
              data-gap="10"
              onClick={onClick}
            >
                   <icon>{icon}</icon>
              {text && <text data-adaptive="desktop">{text}</text>}
         
            </group>
          </Ripple>
        </group>
      </Tooltip>
    </group>
  );

  // Opens or closes one toolbar popover. Functional update: opening another one fires
  // this one's close after it
  const setToolbarItemOpen = (
    key: "export" | "presets" | "menu",
    open: boolean,
  ) => setToolbarOpen((cur) => (open ? key : cur === key ? null : cur));

  // Toolbar button opening a MenuItem list (bottom sheet on mobile devices)
  const renderToolbarItem = (
    key: "export" | "menu",
    title: string,
    icon: React.ReactNode,
    content: (close: () => void, isBottomSheet: boolean) => React.ReactNode,
  ) => (
    <group data-width="auto" data-shrink="no">
      <Popover
        placement="top"
        bottomsheet
        data-space="5"
        data-radius="20"
        content={(close, isBottomSheet) => (
          <group
            data-direction="column"
            data-length={isBottomSheet ? undefined : "240"}
            data-wrap="no"
            data-contain=""
          >
            {content(close, isBottomSheet)}
            {isBottomSheet && (
<>

              <group data-height="20"></group>
              <group  data-direction="column">
                <SheetCloseButton onClose={close} label="Close" />
              </group>

</>
            )}
          </group>
        )}
        open={toolbarOpen === key}
        onOpenChange={(open) => setToolbarItemOpen(key, open)}
      >
        {renderToolbarButton(title, icon, toolbarOpen === key)}
      </Popover>
    </group>
  );

  // Export menu: same items and order as the editor's former Export Icon menu
  const exportItems = [
    {
      icon: <ArrowDown strokeWidth={1.5} size={20} />,
      title: "Download",
      description: "Save icon for later",
      onClick: () => editorRef.current?.downloadSVG(),
    },
    {
      icon: <Copy strokeWidth={1.5} size={20} />,
      title: "Copy",
      description: "Paste in Figma or code ...",
      onClick: () => editorRef.current?.copySVG(),
    },
    {
      icon: "",
      title: "Matrix",
      description: "Grab Raw Data",
      onClick: () => editorRef.current?.copyRawData(),
    },
  ];

  return (
    // Main column: the scroll area, plus the floating toolbar and preview positioned over it
    <group data-height="fit" data-contain="">
      <group
        data-scroll=""
        data-height="fit"
        data-direction="column"
        data-wrap="no"
      >
        <group
          data-position="center"
          data-max-length="700"
          data-space="adaptive-30-50"
          data-gap="15"
        >

          <group data-gap="15" data-space="15" data-direction="column" data-align="center" data-text-align="center">
              <text
                data-weight="700"
                data-wrap="balance"
                data-text-size="large"
                data-font-type="hero"
                data-line="1"
                
              >
                Draw and Export <br></br>Dotted Icons
              </text>
            <text
              data-wrap="wrap"
              data-max-length="340"
              data-line="1.3"
              data-opacity="50"
            >
              Draw with dots in three sizes, or start from a pre-designed icon
              and export it as SVG.
            </text>
          </group>

          <DotToolControls
            isEraserActive={isEraserActive}
            cursorSize={cursorSize}
            onPencil={() => setIsEraserActive(false)}
            onEraser={() => setIsEraserActive(true)}
            onSize={(size) => {
              setCursorSize(size);
              setIsEraserActive(false);
            }}
          />
<group></group>
          <separator data-horizontal="dotted" data-opacity="20"></separator>

          <group data-space-vertical="30">
            <DotDisplayEdit
              ref={editorRef}
              isEraserActive={isEraserActive}
              cursorSize={cursorSize}
              onEraserChange={setIsEraserActive}
              showGuides={showGuides}
              isSymmetry={isSymmetry}
              isAnimated={isAnimated}
              predefinedEncodedDots={encodedDots}
              onNewIcon={handleNewIcon}
              onStartEdit={handleStartEdit}
              onDotsChange={setActiveDots}
            />
          </group>


        {/* keeps the editor's bottom clear of the floating toolbar when scrolled */}
        <group
          data-height="70"
          data-shrink="no"
          data-pointer-event="none"
        ></group>


        </group>


      </group>

      {/* floating toolbar (same as Path Builder's): New, Export, Pre-designed, "…" */}
      <group
        data-position="absolute"
        data-bottom="30"
        data-space-horizontal="30"
        data-width="auto"
        data-align-center="x"
        data-index="2"
        data-gap="10"
        data-wrap="no"
      >

<group           data-background="adaptive-gray"
          data-backdrop="20"
          data-name="toolbar"
          data-space="5"
          data-position="center"
          data-width="max-content"
          data-radius="20"
          data-wrap="no"
          data-align="center"
          data-gap="5">
          <group data-width="auto" data-shrink="no">
            {renderToolbarButton(
              "Clear the canvas and start over",
              <Plus size={20} strokeWidth={1.5} />,
              false,
              () => editorRef.current?.newIcon(),
              "New Icon",
            )}
          </group>
</group>

        <group
          data-background="adaptive-gray"
          data-backdrop="20"
          data-name="toolbar"
          data-space="5"
          data-position="center"
          data-width="max-content"
          data-radius="20"
          data-wrap="no"
          data-align="center"
          data-gap="5"
          //data-border="outline-soft"
        >


          {renderToolbarItem(
            "export",
            "Export Icon",
            <ArrowDownToLine size={20} strokeWidth={1.5} />,
            (close, isBottomSheet) => (
              <group data-direction="column" onClick={close}>
                {exportItems.map((item, index) => (
                  <group
                    key={item.title}
                    data-name="autoseparation"
                    data-animation-name="appear-bottom"
                    data-fill-mode="backwards"
                    data-animation-duration={3 - index * 0.5}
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
            ),
          )}

          <separator data-vertical="" data-height="20"></separator>
          {/* Pre-designed: its own popover (bottom sheet on mobile devices) */}
          <group data-width="auto" data-shrink="no">
            <Popover
              placement="top"
              bottomsheet
              data-space="0"
              data-radius="30"
              bottomsheetProps={{ "data-space": "0" }}
              content={(close, isBottomSheet) => (
                // Both frames have no padding of their own: this sets it. Top/bottom
                // 20 on the sheet (its usual padding), 15 on desktop. Sides are 20 on
                // each part, so header, tiles and Done line up and the strip still
                // scrolls edge to edge
                <group
                  data-direction="column"
                  data-length={isBottomSheet ? undefined : "300"}
                  data-wrap="no"
                  data-gap={isBottomSheet ? "20" : "15"}
                  data-space-vertical={isBottomSheet ? "20" : "15"}
                >
                  <group
                    data-space-horizontal="30"
                    data-space-vertical="15"
                    data-gap="5"
                  >
                    <group>
                      <text
                        data-weight="700"
                        data-wrap="preline"
                        data-text-size="medium"
                        data-ellipsis=""
                        data-font-type="hero"
                        data-line="1"
                      >
                        {presetsTitle}
                      </text>
                    </group>
                    <text data-wrap="wrap" data-opacity="40" data-length="200">
                      {presetsSummary}
                    </text>
                  </group>

                  <separator data-horizontal="" data-opacity="5"></separator>
                  {/* pre-designed tiles in a sideways strip, with the sliding
                      selection indicator */}
                  <group data-scroll-mask="false">
                    <Scroll
                      wheelEnabled
                      buttonProps={{
                        "data-hide": "true",
                      }}
                    >
                      <group
                        ref={setPopoverGrid}
                        data-wrap="no"
                        data-space-horizontal="15"
                      >
                        {buttonData.map((button, index) => (
                          <Tooltip
                            content={button.label}
                            distance={-5}
                            key={index}
                            delay={500}
                          >
                            <group
                              data-radius="20"
                              data-length="80"
                              data-index={selected === index ? "2" : ""}
                              key={index}
                              data-space="10"
                              data-interactive=""
                              data-over-color="neutral"
                              data-cursor="pointer"
                              onClick={() => handleClick(index, button.set)}
                              data-direction="column"
                            >
                              <group data-interact="">
                                <DotDisplay
                                  size={"fit"}
                                  activeIndexes={button.set}
                                />
                              </group>
                            </group>
                          </Tooltip>
                        ))}

                        <group
                          data-pointer-event="none"
                          data-name="grid-indicator"
                          data-position="absolute"
                          data-index="2"
                          style={{
                            width: indicatorStyle.width,
                            height: indicatorStyle.height,
                            transform: `translate(${indicatorStyle.left}px, ${indicatorStyle.top}px)`,
                          }}
                        >
                          <group
                            data-radius="20"
                            data-background="main-alpha-15"
                            data-height="fit"
                          ></group>
                        </group>
                      </group>
                    </Scroll>
                  </group>

                  {isBottomSheet && (
                    <>
                      <separator
                        data-horizontal=""
                        data-opacity="5"
                      ></separator>
                      <group data-space-horizontal="20">
                        <SheetCloseButton onClose={close} label="Done" />
                      </group>
                    </>
                  )}
                </group>
              )}
              open={toolbarOpen === "presets"}
              onOpenChange={(open) => setToolbarItemOpen("presets", open)}
            >
              {renderToolbarButton(
                presetsTitle,
                <IconFolder size={20} stroke={1.5} />,
                toolbarOpen === "presets",
              )}
            </Popover>
          </group>
          {/* floating preview on/off */}
          <group data-width="auto" data-shrink="no">
            {renderToolbarButton(
              showPreview ? "Hide Preview" : "Show Preview",
              showPreview ? (
                <IconEye size={20} stroke={1.5} />
              ) : (
                <IconEyeOff size={20} stroke={1.5} />
              ),
              false,
              togglePreview,
              "Preview",
            )}
          </group>
          <separator data-vertical="" data-height="20"></separator>
          {renderToolbarItem(
            "menu",
            "More",
            <Ellipsis size={20} strokeWidth={1.5} />,
            (close, isBottomSheet) => (
              <DotEditorMenu
                showGuides={showGuides}
                isSymmetry={isSymmetry}
                isAnimated={isAnimated}
                onToggleGuides={() => setShowGuides((prev) => !prev)}
                onToggleSymmetry={toggleSymmetry}
                onToggleAnimated={toggleAnimated}
                onImport={() => editorRef.current?.openImport()}
                closePopover={close}
                isBottomSheet={isBottomSheet}
              />
            ),
          )}
        </group>
      </group>

      {/* floating preview (every width): drag anywhere, invert from its button. It
          starts bottom-right, clear of the toolbar (bottom 30 + 55 tall + 15 gap) */}
      {showPreview && (
        <FloatingPip storageKey="dotEditor_previewPosition" insetBottom={100}>
          <group
            data-animation-name="zoom-in"
            data-fill-mode="backwards"
            data-animation-duration="2.25"
            data-width="auto"
            data-radius="30"
            data-space="10"
            data-border=""
            data-elevation="2"
            data-backdrop={isInverted ? "20-text" : "20-context"}
            data-background={isInverted ? "text" : "context"}
            data-color={isInverted ? "main-background" : "text"}
          >
            <group data-length="150">
              <group
            //    data-direction="column"
             //   data-adaptive="desktop"
                data-gap="5"
           //     data-space="5"
                data-space-bottom="0"
                data-wrap="no"
                data-align="center"
              >
                {/* <text
                  data-weight="700"
                  data-wrap="preline"
                  data-text-size="medium"
                  data-ellipsis=""
                  data-font-type="hero"
                  data-line="1"
                >
                  Preview
                </text> */}

<group data-space-horizontal="15">
                  <text data-opacity="40" data-wrap="wrap">
                  Preview
                </text>
</group>

<Ripple>
                 <group
                  data-interactive=""
                  data-ink-color="neutral"
                  data-shrink="no"
                  data-contain=""
                  data-over-color="neutral"
                  data-space="10"
                  data-radius="20"
                  data-width="auto"
                  data-cursor="pointer"
                  role="button"
                  tabIndex={0}
                  aria-label="Close preview"
                  onClick={togglePreview}
                  onKeyDown={(e: React.KeyboardEvent) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      togglePreview();
                    }
                  }}
                >
                <group data-interact="" data-opacity="30">
                  <X size={20} strokeWidth={1.5}/>
                </group>
               </group>
</Ripple>

              </group>

              <group data-space="15">
                <DotDisplay size="fit" activeDots={activeDots} />
              </group>

              <Ripple>
                <group
                  data-ink-color="neutral"
                  data-contain=""
                  data-space-vertical="15"
                  data-space-horizontal="20"
                  data-align="center"
                  data-justify="center"
                  data-background="adaptive-gray"
                  data-interactive=""
                  data-over-color="neutral"
                  data-radius="30"
                  data-cursor="pointer"
                  role="button"
                  tabIndex={0}
                  aria-pressed={isInverted}
                  onClick={toggleInvert}
                  onKeyDown={(e: React.KeyboardEvent) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleInvert();
                    }
                  }}
                >
                  <text>Invert Colors</text>
                </group>
              </Ripple>
            </group>
          </group>
        </FloatingPip>
      )}
    </group>
  );
}

export default DotIconMaker;
