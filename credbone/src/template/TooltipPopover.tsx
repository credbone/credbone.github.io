import React from "react";
import Ripple from "../components/Ripple";
import Popover from "../components/popover";

import Tooltip from "../components/tooltip";
import Count from "../components/Counter";

import Calculator from "../tools/Calculator";

import sampleImage from "../styles/images/samples/wide_res_71.webp";
import sectionImage from "../styles/images/samples/wide_res_72.webp";
import TooltipPropsDemo from "./TooltipPropsDemo";
import TemplatePageHeader from "./TemplatePageHeader";

const SimplePopover = (
  <group
    data-direction="column"
    data-gap="10"
    data-length="200"
    data-space="20"
  >
    <text data-weight="700" data-font-type="hero" data-text-size="large">
      Popover
    </text>
    <text data-wrap="wrap" data-line="1.3">
      A floating card that appears on click and can flexibly display any
      content.
    </text>
  </group>
);

const SemiSimplePopover = ({
  closePopover,
  isBottomSheet,
}: {
  closePopover: () => void;
  isBottomSheet: boolean;
}) => (
  <group data-direction="column" data-gap={isBottomSheet ? "20" : "15"}>
    <group
      data-direction="column"
      data-gap="15"
      data-space="20"
      data-space-bottom="10"
    >
      <text
        data-weight="700"
        data-ellipsis=""
        data-font-type="hero"
        data-text-size="large"
        data-wrap="preline"
        data-line="1"
      >
        Sample
        {"\n"}
        Popover
      </text>
      <text data-line="1.5" data-wrap="wrap" data-max-length="300">
        Comparing with
        <Tooltip content="Sample Tooltip">
          <text data-weight="700"> Tooltip</text>
        </Tooltip>
        , besides information Popover card can also provide action elements like
        links and buttons.
      </text>
    </group>
    <separator data-horizontal=""></separator>

    <group data-space={isBottomSheet ? "10" : "0"}>
      <Ripple>
        <group
          data-wrap="no"
          data-align="center"
          data-cursor="pointer"
          data-contain=""
          data-interactive=""
          data-space="15"
          data-radius="30"
          data-gap="20"
          onClick={closePopover}
          data-direction="column"
          data-background={isBottomSheet ? "adaptive-gray" : undefined}
        >
          <text data-weight="700">Got It</text>
        </group>
      </Ripple>
    </group>
  </group>
);

const ShowPopover = (
  <Popover
    data-elevation="2"
    placement="auto"
    data-length="200"
    data-space="15"
    data-radius="30"
    content={(closePopover) => (
      <SemiSimplePopover closePopover={closePopover} isBottomSheet={false} />
    )}
  >
    <group
      data-contain=""
      data-width="auto"
      data-interactive=""
      data-over-color="neutral"
      data-space="15"
      data-space-horizontal="40"
      data-radius="30"
      data-cursor="pointer"
      data-background="text"
      data-color="main-background"
    >
      <text data-weight="700">Show Popover</text>
    </group>
  </Popover>
);

const showinsidepopover = (
  <Popover
    bottomsheet
    // bottomsheetProps={
    //   {
    //     "data-max-length" : "260"
    //   }
    // }
    data-elevation="2"
    placement="auto"
    data-length="200"
    data-space="15"
    data-radius="30"
    content={(closePopover, isBottomSheet) => (
      <SemiSimplePopover
        closePopover={closePopover}
        isBottomSheet={isBottomSheet}
      />
    )}
  >
    <group
      data-wrap="no"
      data-align="center"
      data-cursor="pointer"
      data-contain=""
      data-over-color="neutral"
      data-background="text"
      data-color="main-background"
      data-interactive=""
      data-space="15"
      data-radius="30"
      // data-height="80"
      data-gap="20"
      data-justify="center"
    >
      <text data-weight="700">Show Popover</text>
    </group>
  </Popover>
);

const SampleData = <></>;

const SampleTooltipData = (
  <group data-direction="column" data-gap="15">

    <text
      data-weight="700"
       data-text-size="medium-small"
      data-font-type="hero"
      data-wrap="wrap"
      data-ellipsis=""
    >
      Rich Content
    </text>

    <text data-weight="700" data-text-size="xxx-large" data-font-feature="tnum">
      <Count
        from={0}
        to={120.0}
        duration={500}
        decimals={2}
        separator=","
        prefix="$"
        decimalProps={{ "data-weight": "100","data-opacity":"40" }}
      />
    </text>

    <text data-wrap="wrap" data-line="1.3" data-light="">
      Tooltips display informative text when users hover over, focus on, or tap
      an element.
    </text>
  </group>
);

const TooltipPopover: React.FC = () => {
  return (
    <group data-space="30" data-gap="30" data-align="start">
      <TemplatePageHeader
        title="Tooltip & Popover"
        description="Tooltips display informative text when users hover over, focus on, or
          tap an element, while a popover is a floating card that appears when
          users click or hover over an element."
        version="2.1.0"
        type="Component"
        descriptionProps={{ "data-length": "600" }}
      />

      <group>
        <picture
          data-object-position="left"
          data-radius="50"
          data-contain=""
          data-brightness="adaptive"
          data-background="grey-light"
          data-position="absolute"
        >
          <img src={sectionImage} alt="" />
        </picture>

        <group
          data-space="15"
          data-width="auto"
          data-direction="column"
          data-align="start"
          data-gap="15"
        >
          <group
            data-direction="column"
            data-radius="35"
            data-background="main-background"
            data-contain=""
            data-align="center"
            data-space="15"
            data-gap="15"
            data-backdrop="20-adaptive"
          >
            <group data-space="15">
              <text data-wrap="wrap" data-line="1.5" data-max-length="360">
                Click to view a sample popover. The default placement is on top,
                but if there's not enough space, it will find a way to display
                itself.
              </text>
            </group>

            <group>{ShowPopover}</group>
          </group>
        </group>
      </group>

      <group
        data-gap="15"
        data-align="start"
        data-type="column"
        data-column-gap="15"
      >
        <group
          data-height="auto"
          data-radius="30"
          data-elevation="2"
          data-index="2"
          data-contain=""
          data-background="context"
        >
          <group data-space="10" data-gap="10" data-weight="600">
            <group>
              <Popover
                content={SimplePopover}
                data-width="auto"
                data-radius="30"
              >
                <group>
                  <Ripple>
                    <group
                      data-interactive=""
                      data-interact="popover"
                      data-space="20"
                      data-radius="20"
                      data-cursor="pointer"
                      data-contain=""
                    >
                      <text decoration="">Show Simple Popover</text>
                    </group>
                  </Ripple>
                </group>
              </Popover>
            </group>

            <group data-space-horizontal="10">
              <separator data-horizontal="" data-opacity="5"></separator>
            </group>

            <group>
              <Popover
                bottomsheet
                bottomsheetProps={{ "data-space": "0", "data-radius": "35" }}
                placement="right"
                data-radius="35"
                data-space="0"
                data-elevation="2"
                content={(closePopover, isBottomSheet) => (
                  <group data-height="auto" data-radius="10" data-contain="">
                    <group data-space="5">
                      <picture
                        data-radius-top="30"
                        data-object-position="left"
                        data-contain=""
                        data-brightness="adaptive"
                        data-background="grey-light"
                        data-height="200"
                        data-mask="bottom"
                      >
                        <img src={sampleImage} alt="" />
                      </picture>
                    </group>

                    <group
                      data-direction="column"
                      data-space="30"
                      data-space-top="0"
                      data-gap="15"
                    >
                      <text
                        data-weight="700"
                        //   data-color="main"
                        data-ellipsis=""
                        data-font-type="hero"
                        data-text-size="large"
                        data-wrap="preline"
                        data-line="1"
                      >
                        Sample Rich
                        {"\n"}
                        Content
                      </text>

                      <text data-wrap="wrap" data-line="1.5" data-opacity="60">
                        Tooltips display informative text when users hover over,
                        focus on, or tap an element, while a popover is a
                        floating card that appears when users click or hover
                        over an element.
                      </text>
                    </group>

                    <group data-space-horizontal="15">
                      <separator data-horizontal=""></separator>
                    </group>

                    <group
                      //  data-background="main"
                      data-contain=""
                      // data-theme="dark"
                      data-align="center"
                    >
                      <group
                        data-length="fit"
                        data-space={isBottomSheet ? "30" : "15"}
                      >
                        {showinsidepopover}
                      </group>
                    </group>
                  </group>
                )}
                data-length="300"
              >
                <group>
                  <Ripple>
                    <group
                      data-interactive=""
                      data-interact="popover"
                      data-space="20"
                      data-radius="20"
                      data-cursor="pointer"
                      data-contain=""
                    >
                      <text decoration="">Show Rich Popover</text>
                    </group>
                  </Ripple>
                </group>
              </Popover>
            </group>

            <group data-space-horizontal="10">
              <separator data-horizontal="" data-opacity="5"></separator>
            </group>

            <group data-direction="column">
              <Popover
                bottomsheet
                placement="right"
                content={<Calculator />}
                data-length="260"
                data-radius="25"
                data-elevation="2"
                data-space={undefined}
                data-space-top="0"
              >
                <group>
                  <Ripple>
                    <group
                      data-interactive=""
                      data-interact="popover"
                      data-space="20"
                      data-radius="20"
                      data-cursor="pointer"
                      data-contain=""
                    >
                      <text decoration="">Show Mini App</text>
                    </group>
                  </Ripple>
                </group>
              </Popover>




            </group>


              <text
                data-space="20"
                
                data-max-length="300"
                data-wrap="wrap"
                data-opacity="40"
                data-line="1.5"
                data-weight="400"
              >
                The popover content can be a separate fully functional
                component.
              </text>

          </group>
        </group>

        <group
          data-height="auto"
          data-radius="30"
          data-border=""
          data-contain=""
          data-background="context"
        >
          <group data-space="10" data-gap="10" data-weight="600">
            <group>
              <Tooltip content="This is Simple Tooltip">
                <group>
                  <Ripple>
                    <group
                      data-interactive=""
                      data-interact="popover"
                      data-space="20"
                      data-radius="20"
                      data-cursor="pointer"
                      data-contain=""
                    >
                      <text decoration="">Show Simple Tooltip</text>
                    </group>
                  </Ripple>
                </group>
              </Tooltip>
            </group>

            <group data-space-horizontal="10">
              <separator data-horizontal="" data-opacity="5"></separator>
            </group>

            <group>
              <Tooltip
                // delay={0}
                placement="auto"
                data-radius="30"
                data-space="30"
                // data-elevation="2"
                content={SampleTooltipData}
                data-length="300"
                motion="zoom"
              >
                <group>
                  <Ripple>
                    <group
                      data-interactive=""
                      data-interact="popover"
                      data-space="20"
                      data-radius="20"
                      data-cursor="pointer"
                      data-contain=""
                    >
                      <text decoration="">Show Rich Tooltip</text>
                    </group>
                  </Ripple>
                </group>
              </Tooltip>
            </group>
          </group>
        </group>
      </group>

      <TooltipPropsDemo />
    </group>
  );
};
export default TooltipPopover;
