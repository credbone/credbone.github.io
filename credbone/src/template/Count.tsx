import React from "react";

import CountPropsDemo from "./CountPropsDemo";
import TemplatePageHeader from "./TemplatePageHeader";

import sampleImage from "../styles/images/samples/wide_res_66.webp";

const CountPage: React.FC = () => {
  return (
    <group data-space="30" data-gap="30" data-align="start">
      <TemplatePageHeader
        title="Count"
        description="Smoothly transitions a number from a starting value to an ending value."
        version="2.0.0"
        type="Component"
        descriptionProps={{ "data-length": "300" }}
      />

      <group
        data-justify="start"
        data-align="start"
        data-direction="column"
        data-gap="30"
      >
        <group id="count" data-radius="45" data-contain="" data-width="auto">
          <group data-direction="column" data-justify="end">
            <picture
              data-contain=""
              data-brightness="adaptive"
              data-position="absolute"
              data-background="grey-light"
              data-object-position="right"
            >
              <img src={sampleImage} alt="" />
            </picture>

            <group data-space="10">
              <group
                data-length="autofit-600"
                data-background="context"
                data-direction="column"
                data-space="40"
                data-gap="10"
                data-radius="35"
                data-backdrop="20-adaptive"
              >
                <group data-width="auto" data-gap="30">
                  <group data-gap="30" data-direction="column-1200">
                    <text data-wrap="wrap" data-line="1.5" data-length="300">
                      Presets cover counters, currency, percentages, countdowns and
                      temperatures.
                    </text>

                    <separator
                      data-vertical="adaptive-1200"
                      data-height=""
                    ></separator>

                    <text data-wrap="wrap" data-line="1.5" data-length="200">
                      Tune the range, format and easing, then Replay.
                    </text>
                  </group>
                </group>
              </group>
            </group>
          </group>
        </group>

        <CountPropsDemo />
      </group>
    </group>
  );
};

export default CountPage;
