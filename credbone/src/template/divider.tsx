import React, { useState, useEffect } from "react";
import { useTheme } from "../components/ThemeProvider";
import ConfigSlider from "../components/inputs/ConfigSlider";
import ConfigSwap from "../components/inputs/ConfigSwap";

import sectionImage from "../styles/images/samples/wide_res_72.webp";
import { ArrowRight } from "lucide-react";
import Tooltip from "../components/tooltip";
import TemplatePageHeader from "./TemplatePageHeader";
import Ripple from "../components/Ripple";

const Divider: React.FC = () => {
  const [selectedDimension, setselectedDimension] = useState(50);
  const [selectedOpacity, setselectedOpacity] = useState(20);
  const [selectedType, setSelectedType] = useState<string>("");

  const [isInverted, setIsInverted] = useState(true);

  const toggleInvert = () => {
    setIsInverted((prev) => !prev);
  };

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

  const typeOptions = [
    { value: "", name: "Solid" },
    { value: "dotted", name: "Dotted" },
  ];

  const handleTypeSelect = (type: string) => {
    setSelectedType(type);
  };

  return (
    <group data-space="30" data-gap="30">



      <TemplatePageHeader
        title="Divider & Space"
        description="Dividers organize and separate content, while space tokens define
            consistent spacing across layouts."
        version="2.0.0"
        type="Token"
      />


      <group data-gap="30">
        <group
          data-border=""
          data-radius="40"
          data-space="50"
          data-align="center"
          data-direction="column"
          data-fit="1"
          data-min-length="300"
        >
          <group
            data-radius="30"
            data-align="center"
            data-justify="center"
            data-direction="column"
            data-background="text"
            data-color="main-background"
            data-height="40"
            data-length="40"
            data-weight="700"
            data-font-feature="tnum"
          >
            <text>1</text>
          </group>
          <separator
            data-vertical=""
            data-height="50"
            // data-opacity="60"
          ></separator>
          <group data-wrap="no" data-align="center">
            <separator data-horizontal=""></separator>
            <group
              data-border="2"
              data-index="2"
              data-height="5"
              data-length="5"
              data-radius="5"
            ></group>
            <separator data-horizontal=""></separator>
          </group>
        </group>

        <group
          data-border=""
          data-background="text"
          data-color="main-background"
          data-radius="40"
          data-space="50"
          data-align="center"
          data-direction="column"
          data-fit="1"
          data-min-length="300"
        >
          <group
            data-radius="30"
            data-align="center"
            data-justify="center"
            data-direction="column"
            data-background="main-background"
            data-color="text"
            data-height="40"
            data-length="40"
            data-weight="700"
             data-font-feature="tnum"
          >
            <text>1</text>
          </group>
          <separator
            data-vertical=""
            data-height="50"
            // data-opacity="60"
          ></separator>
          <group data-wrap="no" data-align="center">
            <separator data-horizontal=""></separator>
            <group
              data-border="2"
              data-index="2"
              data-height="5"
              data-length="5"
              data-radius="5"
            ></group>
            <separator data-horizontal=""></separator>
          </group>
        </group>
      </group>

 

      <group data-gap="30" data-space="50">
        <group
          data-radius="30"
          data-justify="center"
          data-align="center"
          data-direction="column"
          data-background="text"
          data-color="main-background"
          data-height="40"
          data-length="40"
          data-weight="700"
           data-font-feature="tnum"
        >
          <text>1</text>
        </group>

        <separator data-vertical="" data-height=""></separator>

        <group data-direction="column" data-width="auto" data-gap="10">
          <text data-font-type="hero" data-text-size="large" data-line="1">Divider</text>
          <text
            data-wrap="wrap"
            data-length="200"
            data-opacity="60"
            data-line="1.5"
          >
            Example of a horizontal divider in its default, unconfigured state
          </text>
        </group>
      </group>

      {/* <separator data-horizontal=""></separator> */}

      <group
        data-background={isInverted ? "text" : "adaptive-gray"}
        data-color={isInverted ? "main-background" : ""}
        data-radius="50"
        data-space="30"
        data-align="start"
        data-direction="column"
        data-gap="30"
      >

<group data-space="adaptive-30-50"  data-gap="30">

<group data-height="40"></group>
          <group data-align="center" data-direction="column">
          <group
            data-width="auto"
            data-align="center"
            data-direction="column"
            data-position="absolute"
            data-bottom="0"
            data-opacity={selectedOpacity === 0 ? "100" : "0"}
          >
            <Tooltip
              data-space="20"
              data-radius="20"
              disabled={selectedOpacity !== 0}
              content={
                <text data-wrap="wrap" data-line="1.5" data-length="300">
                  The divider is now completely transparent, yet it still
                  functions as a separator and responds to the parent's gap.
                </text>
              }
            >
              <group
                data-space-vertical="15"
                data-space-horizontal="20"
            //    data-backdrop={isInverted ? "20-context" : "20-text"}
                data-background={isInverted ? "context" : "text"}
                data-color={isInverted ? "text" : "main-background"}
                data-radius="15"
              >
                <text data-text-align="center" data-wrap="wrap">
                  Fully Transparent
                </text>
              </group>
            </Tooltip>
            <separator
              data-vertical=""
              data-height="40"
             
            ></separator>
            <group data-border="2" data-index="2" data-height="5" data-length="5" data-radius="5"></group>
          </group>

          <group data-space-horizontal={selectedDimension}>
            <separator
              data-horizontal={selectedType}
              data-opacity={selectedOpacity}
            ></separator>
          </group>
        </group>

        <group
        data-font-feature="tnum"
          data-align="center"
          data-justify="center"
        //  data-color={isInverted ? "main-background" : "ember-light"}
          data-gap="10"
        >
          <group data-wrap="no" data-align="center">
            <separator
              data-vertical=""
              data-height="15"
              data-opacity="100"
              data-position="absolute"
              data-left="0"
            ></separator>
            <group data-length={selectedDimension}>
              <separator data-horizontal="" data-opacity="100"></separator>
            </group>
            <separator
              data-vertical=""
              data-height="15"
              data-opacity="100"
            ></separator>
            <separator data-horizontal="" data-opacity="100"></separator>

            <separator
              data-vertical=""
              data-height="15"
              data-opacity="100"
            ></separator>

            <group data-length={selectedDimension}>
              <separator data-horizontal="" data-opacity="100"></separator>
            </group>

            <separator
              data-vertical=""
              data-height="15"
              data-opacity="100"
              data-position="absolute"
              data-right="0"
            ></separator>
          </group>

          <group data-align="center" data-justify="center" data-wrap="no">
            <group
              data-align="center"
              data-justify="center"
              data-length={selectedDimension}
            >
              <text>{selectedDimension}</text>
            </group>
            <group
              data-space-horizontal="20"
              data-direction="column"
              data-align="center"
            >
              <text>Auto</text>
            </group>
            <group
              data-align="center"
              data-justify="center"
              data-length={selectedDimension}
            >
              <text>{selectedDimension}</text>
            </group>
          </group>
        </group>

</group>

      </group>

      <group
        data-type="grid"
        data-grid-template="300"
        data-gap="30"
        data-row-gap="15"
        data-align="start"
      >
        <group data-direction="column" data-gap="30" data-align="start">
          <ConfigSwap
            label="Type"
            options={typeOptions}
            value={selectedType}
            onSelect={handleTypeSelect}
          />

          <text data-wrap="wrap" data-line="1.5" data-opacity="60">
            Set the divider's spacing, opacity and style. By default it spans
            its container and takes the surrounding text color.
          </text>

          <group data-width="auto" data-gap="30">
            <separator data-horizontal="dotted" data-opacity="20"></separator>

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
                data-align="center"
                data-wrap="no"
                data-gap="15"
                role="button"
                tabIndex={0}
                aria-pressed={isInverted}
                onClick={toggleInvert}
                onKeyDown={(event: React.KeyboardEvent) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggleInvert();
                  }
                }}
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
        </group>

        <group data-direction="column" data-gap="15">
          <ConfigSlider
            label="Space"
            step={5}
            start={0}
            end={50}
            value={selectedDimension}
            onValueChange={setselectedDimension}
          />
          <ConfigSlider
            label="Opacity"
            step={10}
            start={0}
            end={100}
            value={selectedOpacity}
            onValueChange={setselectedOpacity}
            format={(value) => `${value}%`}
          />
        </group>
      </group>

      <group></group>

      <group data-align="center" data-direction="column" data-gap="50">
        <group></group>
        <group
          data-space="20"
          data-type="grid"
          data-grid-template="300"
          data-gap="50"
        >
          <group data-wrap="no" data-align="center" data-gap="20">
            <separator data-horizontal=""></separator>
            <group
              data-direction="column"
              data-width="auto"
              data-align="center"
              data-text-align="center"
            >
              <text>Center Aligned Text</text>
              <text data-opacity="40" data-line="1.5">
                Example of a horizontal divider
              </text>
            </group>
            <separator data-horizontal=""></separator>
          </group>

          <group data-wrap="no" data-align="center" data-gap="10">
            {/* <group
            data-width="auto"
            data-wrap="no"
            data-align="center"
            data-gap="10"
          >
            <text>Left Aligned Text</text>
          </group> */}
            <separator data-horizontal=""></separator>
            <group
              data-space="10"
              data-align="center"
              data-justify="center"
              data-background=""
              data-border="outline"
              data-width="auto"
              data-interactive=""
              data-over-color="neutral"
              data-radius="10"
              data-cursor="pointer"
            >
              <group data-interact="">
                <ArrowRight strokeWidth={1.5} size={20} />
              </group>
            </group>
            <separator data-horizontal=""></separator>
          </group>

          <group data-wrap="no" data-align="center">
            {/* <group
            data-width="auto"
            data-wrap="no"
            data-align="center"
            data-gap="10"
          >
            <text>Left Aligned Text</text>
          </group> */}
            <separator data-horizontal=""></separator>
            <group
              data-border=""
              data-width="auto"
              data-space="15"
              data-radius="15"
            >
              <text>Sample Title</text>
            </group>
            <separator data-horizontal=""></separator>
          </group>
        </group>
        <group></group>
        <group data-width="auto">
          <picture
            data-radius="45"
            data-contain=""
            data-brightness="adaptive"
            data-background="grey-light"
            data-position="absolute"
            data-object-position="right-bottom"
          >
            <img src={sectionImage} alt="" />
          </picture>

          <group data-space="10">
            <group
              data-length="autofit-600"
              data-direction="column"
              data-radius="35"
              data-background="main-background"
              data-contain=""
              data-align="start"
              data-space="40"
              data-gap="20"
              data-backdrop="20-adaptive"
            >
              <group data-width="auto" data-gap="30">
                <group data-gap="30" data-direction="column-1200">
                  <text data-wrap="wrap" data-line="1.5" data-length="300">
                    Vertical dividers support spacing, opacity, and color
                    customization, with a default height of 30. Parameters are
                    configurable similarly to horizontal dividers.
                  </text>
                  <separator
                    data-vertical="adaptive-1200"
                    data-height=""
                  ></separator>
                  <text data-wrap="wrap" data-line="1.5" data-length="200">
                    Adaptive when configured, switching to horizontal at
                    specific breakpoints.
                  </text>
                </group>
              </group>
            </group>
          </group>
        </group>

        <group data-gap="30">
          <group
            data-border=""
            data-radius="40"
            data-space="50"
            data-align="center"
            data-fit="1"
            data-min-length="300"
            data-wrap="no"
            data-justify="center"
          >
            <group data-length="80"></group>
            <group
              data-wrap="no"
              data-width="auto"
              data-align="center"
              data-direction="column"
            >
              <separator data-vertical="" data-height="40"></separator>
              <group
                data-border="2"
                data-index="3"
                data-height="5"
                data-length="5"
                data-radius="5"
              ></group>
              <separator data-vertical="" data-height="40"></separator>
            </group>
            <group data-length="50">
              <separator data-horizontal=""></separator>
            </group>
            <group
              data-radius="30"
              data-align="center"
              data-justify="center"
              data-direction="column"
              data-background="text"
              data-color="main-background"
              data-height="40"
              data-length="40"
              data-weight="700"
            >
              <text>2</text>
            </group>
          </group>
        </group>
      </group>

      <group data-gap="30" data-space="50">
        <group
          data-radius="40"
          data-justify="center"
          data-align="center"
          data-direction="column"
          data-background="text"
          data-color="main-background"
          data-height="40"
          data-length="40"
          data-weight="700"
        >
          <text>2</text>
        </group>

        <separator data-vertical="" data-height=""></separator>

        <group data-direction="column" data-width="auto" data-gap="10">
          <text data-font-type="hero" data-text-size="large" data-line="1">Vertical Divider</text>
          <text
            data-wrap="wrap"
            data-length="200"
            data-opacity="60"
            data-line="1.5"
          >
            Example of a vertical divider in its default, unconfigured state
          </text>
        </group>
      </group>

<group   data-gap="30" data-type="grid" data-grid-template="300">

<group
        data-background="adaptive-gray"
        data-radius="40"
        data-space="50"
        //  data-align="center"
        data-gap="30"

      >
        <separator
          data-opacity="30"
          data-vertical=""
          data-height="50"
        ></separator>
        <separator
          data-opacity="30"
          data-vertical=""
          data-height="40"
        ></separator>
        <separator data-opacity="30" data-vertical=""></separator>
        <separator
          data-opacity="30"
          data-vertical=""
          data-height="20"
        ></separator>
        <separator
          data-opacity="30"
          data-vertical=""
          data-height="10"
        ></separator>

      </group>


      <group
        data-background="adaptive-gray"
        data-radius="40"
        data-space="50"
        //  data-align="center"
        data-gap="30"

      >


        <text data-wrap="wrap" data-line="1.5" >
        Vertical dividers in various sizes, configurable to fit containers and organize side-by-side content.
        </text>
      </group>

</group>
    </group>
  );
};

export default Divider;
