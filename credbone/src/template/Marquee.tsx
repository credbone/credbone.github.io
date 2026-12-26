import React from "react";

import MarqueePropsDemo from "./MarqueePropsDemo";
import TemplatePageHeader from "./TemplatePageHeader";

import sampleImage from "../styles/images/samples/wide_res_68.webp";

const MarqueePage: React.FC = () => {
  return (
    <group data-space="30" data-gap="30" data-align="start">
      <TemplatePageHeader
        title="Marquee"
        description="Scrolling marquee for its children, with speed control, pause on hover, drag and flick, in LTR and RTL directions."
        version="2.0.0"
        type="Component"
        descriptionProps={{ "data-length": "400" }}
      />

      <group
        data-justify="start"
        data-align="start"
        data-direction="column"
        data-gap="30"
      >
        <group
          id="marquee"
          data-height="auto"
          data-max-height="fit"
          data-radius="45"
          data-contain=""
          data-width="auto"
        >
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
                      Two kinds of content, a long line of text and a strip of mixed UI,
                      run through the same settings.
                    </text>

                    <separator
                      data-vertical="adaptive-1200"
                      data-height=""
                    ></separator>

                    <text data-wrap="wrap" data-line="1.5" data-length="200">
                      Grab the strip to drag or flick it, and it keeps looping on release.
                    </text>
                  </group>
                </group>
              </group>
            </group>
          </group>
        </group>

        <MarqueePropsDemo />
      </group>
    </group>
  );
};

export default MarqueePage;
