import React from "react";

import { BaseColors, NeutralShades } from "./utils/colorData";
import Popover from "../components/popover";
import RichThemePicker from "./richThemePicker";

import CustomColorPicker from "./theme/CustomColorPicker";
import TemplatePageHeader from "./TemplatePageHeader";
import { usePaletteActions } from "../styles/paletteUtils";
import { useTheme } from "../components/ThemeProvider";
import { ArrowDown, Copy } from "lucide-react";
import { getPalette, isColorLight } from "../styles/skin";
import { useSnackbar } from "../components/snackbar/SnackbarContainer";
import Ripple from "../components/Ripple";
import MenuItem from "../components/MenuItem";


export const ColorPalette = [
  {
    textcolor: "-darker",
    code: "-lightest",
    name: "Lightest",
    description: "100",
    paletteKey: "Lightest",
  },
  {
    textcolor: "-darker",
    code: "-lighter",
    name: "Lighter",
    description: "200",
    paletteKey: "Lighter",
  },
  {
    textcolor: "-darker",
    code: "-light",
    name: "Light",
    description: "300",
    paletteKey: "Light",
  },
  {
    textcolor: "-text",
    code: "-soft",
    name: "Soft",
    description: "400",
    paletteKey: "Soft",
  },
  {
    textcolor: "-text",
    code: "",
    name: "Base",
    description: "500",
    paletteKey: "",
  },
  {
    textcolor: "-lighter",
    code: "-deep",
    name: "Deep",
    description: "600",
    paletteKey: "Deep",
  },
  {
    textcolor: "-lighter",
    code: "-dark",
    name: "Dark",
    description: "700",
    paletteKey: "Dark",
  },
  {
    textcolor: "-lightest",
    code: "-darker",
    name: "Darker",
    description: "800",
    paletteKey: "Darker",
  },
  {
    textcolor: "-lightest",
    code: "-darkest",
    name: "Darkest",
    description: "900",
    paletteKey: "Darkest",
  },
];

type Palette = ReturnType<typeof getPalette>;
type SwatchGroup = "Primary" | "Secondary";

const paletteHex = (palette: Palette, group: SwatchGroup, key: string): string =>
  (palette[`color${group}${key}` as keyof Palette] as string) ?? "";

// Hex behind a textcolor suffix, matching the tokens skin.ts writes ("-text" follows the base lightness)
const textHex = (palette: Palette, group: SwatchGroup, textcolor: string): string => {
  if (textcolor === "-text") {
    return isColorLight(paletteHex(palette, group, ""))
      ? paletteHex(palette, group, "Darkest")
      : paletteHex(palette, group, "UltraLight");
  }
  return paletteHex(palette, group, textcolor.charAt(1).toUpperCase() + textcolor.slice(2));
};

interface SwatchGridProps {
  group: SwatchGroup;
  palette: Palette;
  onCopy: (hex: string, label: string) => void;
}

// Each swatch is a two-faced card. On a color change the card turns over: the face turning away
// is frozen with the previous palette (inline hex), the face coming in reads the live tokens.
const SwatchGrid: React.FC<SwatchGridProps> = ({ group, palette, onCopy }) => {
  const base = paletteHex(palette, group, "");
  const [flip, setFlip] = React.useState({ base, live: palette, prev: palette, back: false });

  // A new base color turns every card over (derived state: no flip on mount or theme-mode change)
  if (flip.base !== base) {
    setFlip({ base, live: palette, prev: flip.live, back: !flip.back });
  }

  // The turn starts two frames after the faces are recolored, so the incoming face (and the
  // theme CSS ThemeProvider writes in its effect) is painted while still hidden: no blank faces
  const [rotated, setRotated] = React.useState(flip.back);
  React.useEffect(() => {
    if (rotated === flip.back) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setRotated(flip.back));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [flip.back, rotated]);

  const prefix = group === "Primary" ? "main" : "secondary";

  return (
    <group
      data-type="grid"
      data-grid-template="110/columns-3"
      data-gap="5"
      data-contain=""
    >
      {ColorPalette.map((color, index) => {
        const hex = paletteHex(palette, group, color.paletteKey);

        const renderFace = (isBack: boolean) => {
          // showing: holds the live colors; visible: currently turned toward the viewer
          const showing = flip.back === isBack;
          const visible = rotated === isBack;
          // The hidden face holds the previous palette, painted with its literal values
          const faceHex = showing ? hex : paletteHex(flip.prev, group, color.paletteKey);
          const frozenText = showing ? undefined : textHex(flip.prev, group, color.textcolor);

          return (
            <Ripple key={isBack ? "back" : "front"}>
              <group
                data-ink-color="neutral"
                data-over-color="none"
                data-contain=""
                data-shrink="no"
                data-direction="column"
                data-justify="end"
                data-gap="15"
                data-space="20"
                data-background={showing ? prefix + color.code : undefined}
                data-color={showing ? prefix + color.textcolor : undefined}
                style={showing ? undefined : { backgroundColor: faceHex, color: frozenText }}
                data-wrap="no"
                data-radius="25"
                data-interactive=""
                data-align="start"
                data-cursor="pointer"
                data-react="brightness"
                data-backface-visibility="hidden"
                data-rotate-y={isBack ? "180" : undefined}
                data-pointer-event={visible ? undefined : "none"}
                aria-hidden={!visible}
                onClick={() => onCopy(hex, `${group} ${color.name}`)}
              >
                <group data-height="20" data-align="start">
                  {color.name === "Base" && (
                    <group
                      data-interact=""
                      data-space="3"
                      data-background={showing ? prefix + color.textcolor : undefined}
                      style={showing ? undefined : { backgroundColor: frozenText }}
                      data-width="auto"
                      data-radius="10"
                    />
                  )}
                </group>

                <group data-direction="column" data-width="auto">
                  <text data-ellipsis="" data-light="">
                    {color.description}
                  </text>
                  <text data-ellipsis="" data-font-type="hero">
                    {color.name}
                  </text>
                </group>
                <group data-width="auto" data-gap="15">
                  <separator data-horizontal="" data-interact=""></separator>
                  <text
                    data-ellipsis=""
                    data-text-transform="uppercase"
                    data-font-feature="tnum"
                    data-opacity="50"
                  >
                    {faceHex.replace("#", "")}
                  </text>
                </group>
              </group>
            </Ripple>
          );
        };

        return (
          <group key={index} data-perspective="1500">
            <group
              data-type="stack"
              data-height="fit"
              data-transform-style="preserve-3d"
              data-transition-prop="transform"
              data-duration="4.5"
              // Kept on its own GPU layer, so a turn never starts by building one
              data-will-change="transform"
              // Wave out from 500 (Base, index 4): each step away starts 0.1s later
              data-delay={index === 4 ? undefined : String(Math.abs(index - 4))}
              data-rotate-y={rotated ? "180" : undefined}
            >
              {renderFace(false)}
              {renderFace(true)}
            </group>
          </group>
        );
      })}
    </group>
  );
};

// Tints & Blend — tokens defined in styles/controls/color.css

interface MixItem {
  name: string;
  description: string;
  value: string;
  token: string;
  css: string;
  textColor: string;
}

const tintSteps = [
  { percent: 5, name: "Whisper" },
  { percent: 10, name: "Wash" },
  { percent: 20, name: "Tint" },
];

const getTints = (group: "main" | "secondary"): MixItem[] =>
  tintSteps.map(({ percent, name }) => ({
    name,
    description: group === "main" ? "Primary" : "Secondary",
    value: `${percent}%`,
    token: `${group}-tint-${percent}`,
    css: `color-mix(in oklch, var(--${group}-color) ${percent}%, var(--context))`,
    textColor: "text",
  }));

const blends: MixItem[] = [
  { percent: 25, name: "Primary Lean" },
  { percent: 50, name: "Midpoint" },
  { percent: 75, name: "Secondary Lean" },
].map(({ percent, name }) => ({
  name,
  description: "Blend",
  value: `${100 - percent} / ${percent}`,
  token: `blend-${percent}`,
  css: `color-mix(in oklch, var(--main-color), var(--secondary-color) ${percent}%)`,
  textColor: percent > 50 ? "secondary-text" : "main-text",
}));

// Primary tints → secondary tints → blends
const MixItems: MixItem[] = [...getTints("main"), ...getTints("secondary"), ...blends];

interface MixSwatchProps {
  item: MixItem;
  onCopy: (item: MixItem) => void;
}

const MixSwatch: React.FC<MixSwatchProps> = ({ item, onCopy }) => {
  return (
    <Ripple>
      <group
        data-ink-color="neutral"
        data-over-color="none"
        data-contain=""
        data-length="auto"
        data-shrink="no"
        data-direction="column"
        data-justify="end"
        data-gap="15"
        data-width="auto"
        data-space="20"
        data-background={item.token}
        data-color={item.textColor}
        data-wrap="no"
        data-radius="25"
        data-interactive=""
        data-align="start"
        data-cursor="pointer"
        data-react="brightness"
        onClick={() => onCopy(item)}
      >
        <group data-height="20" />
        <group data-direction="column" data-width="auto">
          <text data-ellipsis="" data-light="">
            {item.description}
          </text>
          <text data-ellipsis="" data-font-type="hero">
            {item.name}
          </text>
        </group>
        <group data-width="auto" data-gap="15">
          <separator data-horizontal="" data-interact=""></separator>
          <text data-ellipsis="" data-opacity="50">
            {item.value}
          </text>
        </group>
      </group>
    </Ripple>
  );
};

const Colors: React.FC = () => {
  const { theme } = useTheme();
  const { downloadPaletteSVG, copyPaletteSVG } = usePaletteActions();
  const { addSnackbar } = useSnackbar();

  const palette = getPalette(theme.colorPrimary, theme.colorSecondary);

  const copyHex = async (hex: string, label: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      addSnackbar(
        <group data-gap="10" data-align="center" data-wrap="no">
          <text
            data-ellipsis=""
            data-opacity="50"
            data-text-transform="uppercase"
            data-font-feature="tnum"
          >
            {hex.replace("#", "")}
          </text>
          <text>{label} copied</text>
        </group>,
        1500,
      );
    } catch {
      addSnackbar("Failed to copy.", 1500);
    }
  };

  const copyMix = async (item: MixItem) => {
    try {
      await navigator.clipboard.writeText(item.css);
      addSnackbar(
        <group data-gap="10" data-align="center" data-wrap="no">
          <text data-ellipsis="" data-opacity="50">
            CSS
          </text>
          <text>{item.name} copied</text>
        </group>,
        1500,
      );
    } catch {
      addSnackbar("Failed to copy.", 1500);
    }
  };

  const shades = [
    // { suffix: "-lighter", label: "Lighter", key: "lighter", textColor: (v: string) => v + "-darker", },
    {
      suffix: "-light",
      label: "Soft",
      key: "light",
      textColor: (v: string) => v + "-darker",
    },
    {
      suffix: "",
      label: "Base",
      key: "base",
      textColor: (v: string, light?: string) =>
        light ? v + "-darker" : "white",
    },
    {
      suffix: "-dark",
      label: "Deep",
      key: "dark",
      textColor: (v: string) => v + "-lighter",
    },
    // { suffix: "-darker", label: "Darker", key: "darker", textColor: (v: string) => v + "-lighter", },
  ];

  const { themeMode } = useTheme();
  const neutralHex = (paletteKey: string) => {
    const key = (paletteKey.toLowerCase() ||
      "base") as keyof typeof NeutralShades.light;
    return themeMode === "dark"
      ? NeutralShades.dark[key]
      : NeutralShades.light[key];
  };


  const menuItems = [
  { icon: <ArrowDown strokeWidth={1.5} size={20} />, title: "Download", description: "Save palette for later", onClick: () => downloadPaletteSVG(theme), },
  { icon: <Copy strokeWidth={1.5} size={20} />, title: "Copy", description: "Paste in Figma or code ...", onClick: () => copyPaletteSVG(theme), },
];

  return (
    <group
      data-space="30"
      data-gap="30"
      data-direction="column"
      data-align="start"
    >
      <TemplatePageHeader
        title="Color System"
        description="A color system can assist in crafting a color palette that mirrors
          brand or personal style, while also considering features like dark
          mode compatibility for a seamless user experience across different
          interfaces."
        version="3.0.2"
        type="Token"
        descriptionProps={{ "data-length": "600" }}
      />

      <group data-gap="30">
        <group data-gap="30" data-align="end" data-justify="space-between" data-space="30" >


          <group data-direction="column" data-gap="10" data-width="auto">
            <text data-wrap="wrap" data-font-type="hero" data-text-size="large" data-line="1">
              Primary Color
            </text>
                        <text
              data-wrap="wrap"
              data-light=""
              data-line="20"
              data-max-length="320"
            >
              The selected color will define the UI, with additional shades
              generated automatically.
            </text>
          </group>



          <group data-gap="20" data-width="auto" data-align="center">

            <separator data-vertical="adaptive-1200" data-height="30"></separator>
            <Popover
              data-direction="row"
              content={
                <group
                  data-animation-name="appear-bottom"
                  data-fill-mode="backwards"
                  data-animation-duration="1.25"
                >
                  <RichThemePicker pickerType="primary" />
                </group>
              }
              data-space="5"
              data-radius="15"
              data-backdrop="10"
              data-width="auto"
            >
              <group
                data-width="auto"
                data-over-color="none"
                data-interactive=""
                data-cursor="pointer"
                data-align="center"
                data-wrap="no"
                data-gap="15"
                data-autofit="1-800"
              >
<Ripple>
                  <group
                  data-interact=""
                  data-direction="column"
                  data-react="background"
                  data-over-color="neutral"
                  data-space="20"
                  data-radius="20"
                                    data-contain=""
                  data-ink-color="neutral"
                >
                  <text data-weight="700">Swatches</text>
                  <text data-opacity="30">Select from presets</text>
                </group>
</Ripple>
              </group>
            </Popover>
            <separator data-vertical="adaptive" data-height="30"></separator>
            <CustomColorPicker target="primary" />
            <separator data-vertical="adaptive" data-height="30"></separator>
            <Popover

bottomsheet

              data-space="5"
              data-radius="20"
              content={(closePopover, isBottomSheet) => (
                <group
                  data-direction="column"
                  data-length={isBottomSheet ? undefined: "240"}
                  onClick={closePopover}
                  data-contain=""
                >
                  {/* <group
                    data-animation-name="appear-bottom"
                    data-fill-mode="backwards"
                    data-animation-duration="2.75"
                    data-name="autoseparation"
                  >
                    <group
                      data-space={isBottomSheet ? "20" : "15"}
                      data-align="center"
                      data-gap="15"
                      data-interactive=""
                      data-radius="15"
                      data-cursor="pointer"
                      onClick={() => downloadPaletteSVG(theme)}
                      data-wrap="no"
                    >
                      <group
                        data-length="20"
                        data-opacity="30"
                        data-interact=""
                      >
                        <ArrowDown strokeWidth={1.5} size={20} />
                      </group>
                      <group data-direction="column" data-width="auto">
                        <text data-weight="700">Download</text>
                        <text data-opacity="30">Save palette for later</text>
                      </group>
                    </group>
                  </group>
                  <group
                    data-animation-name="appear-bottom"
                    data-fill-mode="backwards"
                    data-animation-duration="3.25"
                    data-name="autoseparation"
                  >
                    <separator
                      data-horizontal=""
                      data-margin-horizontal="10"
                      data-opacity="5"
                    ></separator>
                    <group
                      data-space={isBottomSheet ? "20" : "15"}
                      data-align="center"
                      data-gap="15"
                      data-interactive=""
                      data-radius="15"
                      data-cursor="pointer"
                      onClick={() => copyPaletteSVG(theme)}
                      data-wrap="no"
                    >
                      <group
                        data-length="20"
                        data-opacity="30"
                        data-interact=""
                      >
                        <Copy strokeWidth={1.5} size={20} />
                      </group>
                      <group data-direction="column" data-width="auto">
                        <text data-weight="700">Copy</text>
                        <text data-opacity="30">
                          Paste in Figma or code ...
                        </text>
                      </group>
                    </group>
                  </group> */}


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
              )}
            >
              <group
                data-width="auto"
                data-over-color="none"
                data-interactive=""
                data-cursor="pointer"
                data-align="center"
                data-wrap="no"
                data-gap="5"
                data-autofit="1-800"
              >
<Ripple>
                  <group
                  data-interact=""
                  data-direction="column"
                  data-react="background"
                  data-over-color="neutral"
                  data-space="20"
                  data-radius="20"
                  data-contain=""
                  data-ink-color="neutral"
                >
                  <text data-weight="700">Export</text>
                  <text data-opacity="30">Grab palette files</text>
                </group>
</Ripple>
              </group>
            </Popover>
          </group>
        </group>
        <SwatchGrid group="Primary" palette={palette} onCopy={copyHex} />
      </group>

      <group data-gap="30">
        <group data-gap="30" data-align="end" data-justify="space-between" data-space="30"  >
          <group data-direction="column" data-gap="10" data-width="auto">
            <text data-wrap="wrap" data-font-type="hero" data-text-size="large" data-line="1">
              Secondary Color
            </text>

            <text
              data-wrap="wrap"
              data-light=""
              data-line="20"
              data-max-length="280"
            >
              The selected color will define the UI, with additional shades
              generated automatically.
            </text>

          </group>
          <group data-gap="20" data-width="auto" data-align="center" >

            <separator data-vertical="adaptive-1200" data-height="30"></separator>
            <Popover
            data-direction="row"
              content={
                <group
                  data-animation-name="appear-bottom"
                  data-fill-mode="backwards"
                  data-animation-duration="1.25"
                >
                  <RichThemePicker pickerType="secondary" />
                </group>
              }
              data-space="5"
              data-radius="15"
              data-backdrop="10"
              data-width="auto"
            >
              <group
                data-width="auto"
                data-over-color="none"
                data-interactive=""
                data-cursor="pointer"
                data-align="center"
                data-wrap="no"
                data-gap="5"
                data-autofit="1-800"
              >
<Ripple>
                  <group
                  data-interact=""
                  data-direction="column"
                  data-react="background"
                  data-over-color="neutral"
                  data-space="20"
                  data-radius="20"
                  data-ink-color="neutral"
                  data-contain=""
                >
                  <text data-weight="700">Swatches</text>
                  <text data-opacity="30">Select from presets</text>
                </group>
</Ripple>
              </group>
            </Popover>
            <separator data-vertical="adaptive" data-height="30"></separator>
            <CustomColorPicker target="secondary" />
          </group>
        </group>
        <SwatchGrid group="Secondary" palette={palette} onCopy={copyHex} />
      </group>

      <group data-gap="30">
        <group data-gap="10" data-align="center" data-space="30">
          <group data-direction="column" data-gap="10">
            <text data-wrap="wrap" data-font-type="hero" data-text-size="large" data-line="1">
              Tints & Blend
            </text>
          </group>
          <group data-gap="30" data-wrap="no">
            <text
              data-wrap="wrap"
              data-light=""
              data-line="20"
              data-max-length="400"
            >
              Theme colors washed into the surface, adapting to dark mode, and
              blended into each other in OKLCH for clean midtones.
            </text>
          </group>
        </group>
        <group
          data-type="grid"
          data-grid-template="110/columns-3"
          data-gap="5"
          data-contain=""
        >
          {MixItems.map((item) => (
            <MixSwatch key={item.token} item={item} onCopy={copyMix} />
          ))}
        </group>
      </group>

      <group data-gap="30">
        <group data-gap="10" data-align="center" data-space="30">
          <group data-direction="column" data-gap="10">
            <text data-wrap="wrap" data-font-type="hero" data-text-size="large" data-line="1">
              Neutral Scale
            </text>
          </group>
          <group data-gap="30" data-wrap="no">
            <text
              data-wrap="wrap"
              data-light=""
              data-line="20"
              data-max-length="400"
            >
              Neutral shades automatically adapt to light and dark mode,
              ensuring consistent contrast and readability across the entire UI.
            </text>
          </group>
        </group>
        <group
          data-type="grid"
          data-grid-template="110/columns-3"
          data-gap="5"
          data-contain=""
        >
          {ColorPalette.map((color, index) => {
            const hex = neutralHex(color.paletteKey);
            return (
              <Ripple key={index}>
                <group
                  key={index}
                  data-contain=""
                  data-length="auto"
                  data-shrink="no"
                  data-direction="column"
                  //     data-ratio="1:1"
                  data-justify="end"
                  data-width="auto"
                  data-space="20"
                  data-background={"neutral" + color.code}
                  data-color={"neutral" + color.textcolor}
                  data-wrap="no"
                  data-radius="25"
                  data-gap="15"
                  data-ink-color="neutral"
                  data-interactive=""
                  data-align="start"
                  data-cursor="pointer"
                  data-react="brightness"
                  data-over-color="none"
                  onClick={() => copyHex(hex, `Neutral ${color.name}`)}
                >
                  <group data-height="20" />
                  <group data-direction="column">
                    <text data-ellipsis="" data-light="" data-color="reset">
                      {color.description}
                    </text>
                    <text
                      data-ellipsis=""
                      data-font-type="hero"
                      data-color="reset"
                    >
                      {color.name}
                    </text>
                  </group>

                  <group data-width="auto" data-gap="15" data-color="reset">
                    <separator data-horizontal="" data-interact=""></separator>
                    <text
                      data-ellipsis=""
                      data-text-transform="uppercase"
                      data-font-feature="tnum"
                      data-opacity="50"
                    >
                      {hex.replace("#", "")}
                    </text>
                  </group>
                </group>
              </Ripple>
            );
          })}
        </group>
      </group>

      <group data-gap="30">
        <group data-direction="column" data-gap="10" data-space="30">
          <text data-font-type="hero" data-text-size="large" data-wrap="wrap" data-line="1">
            Base Colors
          </text>
          <text
            data-wrap="wrap"
            data-length="400"
            data-line="1.5"
            data-light=""
          >
            Collection of predefined shades to complement design and maintain
            consistency across system.
          </text>
        </group>
        <group
          data-shrink="no"
          data-type="grid"
          data-gap="5"
          data-grid-template="58"
          //  data-contain=""
        >
          {BaseColors.map((color, i) => (
              <group
               key={i}
                data-position="bottom"
                data-wrap="no"
                data-direction="column"
                data-gap="5"
                data-height="fit"
                data-cursor="pointer"
              >
                {shades.map((shade) => {
                  const hex =
                    (color[shade.key as keyof typeof color] as string) ?? "";
                  return (
                    <Popover

               //     bottomsheet
                    bottomsheetProps={
                      {
                        "data-space":"0",
                        
                      }
                    }

                    data-contain=""
                      key={shade.key}
                      data-background={undefined}
                      data-length="180"
                      data-space={undefined}
                      data-radius="25"
                      data-elevation={undefined}
                      data-animation-name="appear-bottom"
                      data-fill-mode="backwards"
                      data-animation-duration="1.75"
                      content={(closePopover, isBottomSheet) => (
                        <group
                          //   onClick={closePopover}
                          data-direction="column"
                          data-interactive=""
                          data-over-color="none"
                        >
                          <Ripple>
                            <group
                              data-ink-color="neutral"
                              data-cursor="pointer"
                               data-radius="25"
                              data-background={color.value + shade.suffix}
                              data-color={shade.textColor(
                                color.value,
                                color.light_text,
                              )}
                              data-react="brightness"
                              data-gap="25"
                              data-space="25"
                              data-direction="column"
                              data-align="start"
                              onClick={() => {
                                copyHex(hex, `${shade.label} ${color.name}`);
                                   closePopover();
                              }}
                            >
                              <group
                                data-width="auto"
                                data-gap="25"
                                data-animation-name="appear-bottom"
                                data-fill-mode="backwards"
                                data-animation-duration="2.25"
                              >
                                <text
                                  data-wrap="wrap"
                                //  data-weight="700"

                                >
                                  {shade.label}
                                  <br />
                                  {color.name}
                                </text>
                                <text
                                  data-wrap="wrap"
                                  data-line="1"
                                 // data-opacity="70"
                                  data-text-size="large"

                                  data-text-clamp={isBottomSheet ? "72" : undefined}
                                  data-font-type="hero"
                                >
                                  {color.description}
                                </text>
                              </group>

                              <group
                                data-width="auto"
                                data-gap="25"
                                data-animation-name="appear-bottom"
                                data-fill-mode="backwards"
                                data-animation-duration="2.75"
                              >
                                <separator
                                  data-horizontal=""
                                  data-interact=""
                                />
                             
                                <text
                                  data-wrap="wrap"
                                  data-line="1.2"
                                  data-text-transform="uppercase"
                                  data-font-feature="tnum"
                                  data-opacity="70"
                                >
                                  {hex.replace("#", "")}
                                </text>
                              </group>
                            </group>
                          </Ripple>
                        </group>
                      )}
                    >
                      <group
                        data-interactive=""
                        data-over-color="none"
                        data-ratio="1:1"
                        data-expand-react="space"
                        data-duration="1.25"
                        data-transition-prop="padding"
                      >
                        <group
                          data-expand-react="radius"
                          data-duration="2.25"
                          data-transition-prop="border-radius"
                          data-interactive=""
                          data-interact=""
                          data-radius="15"
                          data-height="fit"
                          data-background={color.value + shade.suffix}
                          data-color={shade.textColor(
                            color.value,
                            color.light_text,
                          )}
                        />
                      </group>
                    </Popover>
                  );
                })}
              </group>
          ))}
        </group>
      </group>
    </group>
  );
};

export default Colors;
