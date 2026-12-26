import React, { useState } from "react";
import CustomSlider from "../components/inputs/slider";
import TickComponent from "../components/inputs/TickComponent";
import sectionImage from "../styles/images/samples/wide_res_70.webp";
import GaugeZoom from "../components/dashboard/GaugeZoom";
import TemplatePageHeader from "./TemplatePageHeader";

const RangeSlider: React.FC = () => {
  const [sliderValue, setSliderValue] = useState(25); // Initial value for the slider
  const [sliderValue_2, setSliderValue_2] = useState(23); // Initial value for the slider
  const [sliderValue_3, setSliderValue_3] = useState(60); // Initial value for the slider

  const [GaugeValue, setGaugeValue] = useState(90); // Initial value for the slider
  const [grainValue, setGrainValue] = useState(180);
  const [exposureValue, setExposureValue] = useState(90);
  const [warmthValue, setWarmthValue] = useState(240);
  const [contrastValue, setContrastValue] = useState(120);

  const sizes = ["XS", "S", "M", "L", "XL"];
  const [sizeIndex, setSizeIndex] = useState(2);

  return (
    <group data-space="30" data-gap="30" data-align="start">
      <TemplatePageHeader
        title="Range Slider"
        description="A modern, flexible React range slider with dynamic value mapping and customizable styles for seamless integration."
        version="0.1.2"
        type="Component"
        descriptionProps={{ "data-length": "500" }}
      />

      <group data-width="auto">
        <picture
          data-radius="45"
          data-contain=""
          data-brightness="adaptive"
          data-background="grey-light"
          data-position="absolute"
        >
          <img
            src={sectionImage}
            alt=""
            style={{ objectPosition: `${sliderValue}% ${sliderValue}%` }}
            data-duration="none"
          />
        </picture>

        <group data-space="10">
          <group
            data-length="autofit-600"
            data-direction="column"
            data-radius="35"
            data-background="main-background"
            data-contain=""
            data-align="start"
            data-space="20"
            data-gap="20"
            data-backdrop="20-adaptive"
          >
            <group  >
              <group data-space="15" data-length="360">
                <text data-wrap="wrap"  data-line="1.5">
                  By default, the slider is configured to fit the available
                  space, use a neutral palette, and display the current value on
                  the handle.
                </text>
              </group>

              <group>
                <group>
                  <CustomSlider
                  edgeGap={30}
                    start={0}
                    end={100}
                    trackLeftProps={{"data-height":"1"}}
                    trackRightProps={{"data-height":"1", "data-opacity":"20"}}
                    value={sliderValue}
                    onValueChange={(value) => setSliderValue(value)}
                  />
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>

      <group data-gap="15" data-type="grid" data-grid-template="200">
        <group
          //  data-length="400"
          data-background="adaptive-gray"
          data-radius="40"
          data-space="20"
          data-gap="5"
        >
<group    data-space="15"  data-gap="30">

          <group data-direction="column" data-gap="30">
            <group data-text-size="64" data-weight="300">
              <text data-line="1">{sliderValue_2}</text>
              <text data-line="1">°</text>
            </group>
          </group>
          <text
            data-wrap="wrap"
            data-max-length="300"
            
            data-line="1.5"
          >
            Showcases range ticks with primary color applied to slider UI
          </text>
          <group data-gap="15" data-radius="30">
            <TickComponent
            data-opacity="50"
              tickCount={15}
              emphasizeEdges
              emphasizeCenter
              heights={{ minor: 15, major: 20, center: 30 }}
            />
            <group data-justify="space-between">
              <text>10</text>
              <text>18</text>
              <text>26</text>
            </group>

          </group>

</group>



            <CustomSlider
              start={10}
              end={26}
              edgeGap={30}
              value={sliderValue_2}
              onValueChange={(value) => setSliderValue_2(value)}
              handlerProps={{
                "data-background": "main",
                "data-color": "main-text",
              }}
              trackLeftProps={{ "data-background": "main" }}
              trackRightProps={{ "data-opacity": "10" }}
            />


        </group>

        <group
          data-space="20"
          data-background="context"
          data-radius="40"
          data-gap="15"
          data-theme="dark"
          data-direction="column"
          //   data-length="400"
          data-justify="end"
        >

<group data-space="15">
            <text
            data-wrap="wrap"
            data-max-length="200"
            
            data-line="1.5"
          >
            Adapts to various environments and backgrounds
          </text>
</group>

          <group data-gap="15">
            <CustomSlider
              start={0}
              end={120}
              edgeGap={30}
              value={sliderValue_3}
              onValueChange={(value) => setSliderValue_3(value)}
              trackRightProps={{ "data-opacity": "30" }}
            />
          </group>
        </group>

        <group
          //  data-length="400"
          //  data-background="adaptive-gray"
          data-border=""
          data-radius="40"
          //data-justify="end"
          data-direction="column"
          // data-space="30"
          data-gap="30"
        >
          <group
            data-ratio="4:5"
            data-height="fit"
            data-direction="column"
            data-contain=""
          >
            <GaugeZoom
              value={GaugeValue}
              max={360}
              size={0}
              strokecolor="adaptive-gray"
              labelDuration={450}
              ringDuration={350}
              arcDuration={450}
              arcDelay={0}
              easing="cubic-bezier(.2,.8,.2,1)"
            />

            <group
              data-gap="15"
              data-radius="30"
              data-position="bottom"
              data-space="20"
            >
              {/* <group data-direction="column"  >


<text
  data-wrap="wrap"
data-text-align="center"
  
  data-line="1.5"


>
Custom handle using different properties
</text>
</group> */}

              <CustomSlider
                start={0}
                edgeGap={30}
                end={360}
                step={5}
                value={GaugeValue}
                onValueChange={(value) => setGaugeValue(value)}
                //  handlerWidth={40}
                unit="°"
                handlerProps={{
                  "data-background": "none",
                  "data-color": "text",
                  "data-border": "inset-2",
                }}
                trackLeftProps={{ "data-margin-right": "0" }}
                trackRightProps={{ "data-opacity": "10" }}
              />
            </group>
          </group>
        </group>

        {/* <group
          data-background="context"
          data-radius="30"
          data-space="15"
          data-gap="15"
          data-direction="column"
          data-justify="end"
          data-border=""
        >
<group data-space="15">
            <text
            data-wrap="wrap"
            data-max-length="200"
            
            data-line="1.5"
          >
            Filled track with tick marks and inline label and value
          </text>
</group>





          <group
            data-space="3"
          //  data-background="adaptive-gray"
            data-length="300"
            data-radius="15"
            data-border=""
            data-contain=""
         //   data-height="40"
          >
            <group
              data-position="absolute"
              data-width="fit"
              data-left="0"
              data-top="0"
              data-space-horizontal="25"
              data-height="fit"
              data-align="center"
              data-mask="left-right"
data-pointer-event="none" 
            >
              <TickComponent
                tickCount={10}
              //  majorEvery={5}
                emphasizeCenter={false}
                data-opacity="70"
                data-align="center"
             //   data-height="40"
                heights={{ minor: 8, major: 8, center: 30 }}
              ></TickComponent>
            </group>



<group             data-radius="12"
            data-contain="">
              <CustomSlider

              // edgeGap={30}
              label=""
             // showValueOnDrag
              start={0}
              end={360}
              step={5}
              value={grainValue}
              onValueChange={(value) => setGrainValue(value)}
              handlerProps={{
                "data-height": "40",
                "data-background": "none",
              }}
              fillProps={{ "data-background": "neutral-light", "data-height": "40", "data-radius": "12", "data-opacity": "80" }}
              trackLeftProps={{ "data-background": "none" }}
              trackRightProps={{ "data-background": "none" }}
            />
</group>

             <group data-position="absolute" data-pointer-event="none" data-height="fit" data-left="0" data-top="0" data-width="auto" data-align="center" data-space-horizontal="15" data-justify="center">
              <text>Grain</text>
            </group>

             <group data-position="absolute" data-pointer-event="none"  data-height="fit" data-right="0" data-top="0" data-width="auto" data-align="center" data-space-horizontal="15" data-justify="center">
              <text>{grainValue}</text>
            </group>
          </group>


        </group> */}
      </group>

      {/* <group data-gap="30">
        <group data-direction="column" data-gap="15" data-space="30">
          <text data-font-type="hero" data-text-size="large" data-wrap="wrap">
            Deep Customization
          </text>
          <text
            data-wrap="wrap"
            data-max-length="400"
            data-line="1.5"
            data-opacity="60"
          >
            Clear the tracks, widen the handle and layer ticks behind it to turn
            the slider into a dial-like control with a text label that switches
            to the value while dragging.
          </text>
        </group>

        <group data-gap="15" data-direction="column" data-length="300">


          <group data-elevation="2" data-radius="25" data-index="2" data-contain="">
            <group data-align="center" data-gap="15" data-space="25">


          <group>
            <group
              data-position="absolute"
              data-width="fit"
              data-left="0"
              data-top="0"
              data-space-horizontal="20"
              data-height="fit"
              data-align="center"
            >
              <TickComponent
                tickCount={20}
                majorEvery={5}
                emphasizeCenter={false}
                data-opacity="80"
                data-align="center"
                data-height="40"
                heights={{ minor: 8, major: 18, center: 30 }}
              ></TickComponent>
            </group>

            <CustomSlider
              // edgeGap={30}
              label="Warmth"
              showValueOnDrag
              start={0}
              end={360}
              step={5}
              value={warmthValue}
              onValueChange={(value) => setWarmthValue(value)}
              handlerWidth={100}
              handlerProps={{
                "data-height": "40",
                "data-background": "text",
                "data-color": "main-background",

              }}
              trackLeftProps={{ "data-background": "none" }}
              trackRightProps={{ "data-background": "main-background","data-height":"30", "data-opacity":"70","data-margin-left": undefined }}
            />
          </group>


            </group>
            <separator data-horizontal="dotted" data-opacity="20"></separator>
            <group data-align="center" data-gap="15" data-space="25">


          <group

          >
            <group
              data-position="absolute"
              data-width="fit"
              data-left="0"
              data-top="0"
              data-space-horizontal="20"
              data-height="fit"
              data-align="center"
            >
              <TickComponent
                tickCount={20}
                majorEvery={5}
                emphasizeCenter={false}
                data-opacity="80"
                data-align="center"
                data-height="40"
                heights={{ minor: 8, major: 18, center: 30 }}
              ></TickComponent>
            </group>

            <CustomSlider
              // edgeGap={30}
              label="Contrast"
              showValueOnDrag
              start={0}
              end={360}
              step={5}
              value={contrastValue}
              onValueChange={(value) => setContrastValue(value)}
              handlerWidth={100}
              handlerProps={{
                "data-height": "40",
                "data-background": "text",
                "data-color": "main-background",

              }}
              trackLeftProps={{ "data-background": "none" }}
              trackRightProps={{ "data-background": "main-background","data-height":"30", "data-opacity":"70","data-margin-left": undefined }}
            />
          </group>


            </group>
          </group>


          <group
            data-space="3"
          //  data-background="adaptive-gray"
            data-length="300"
            data-radius="15"
            data-border=""
            data-contain=""
         //   data-height="40"
          >
            <group
              data-position="absolute"
              data-width="fit"
              data-left="0"
              data-top="0"
              data-space-horizontal="25"
              data-height="fit"
              data-align="center"
              data-mask="left-right"
data-pointer-event="none" 
            >
              <TickComponent
                tickCount={18}
              //  majorEvery={5}
                emphasizeCenter={false}
                data-opacity="70"
                data-align="center"
             //   data-height="40"
                heights={{ minor: 8, major: 8, center: 30 }}
              ></TickComponent>
            </group>



<group             data-radius="12"
            data-contain="">
              <CustomSlider

              // edgeGap={30}
              label=""
             // showValueOnDrag
              start={0}
              end={360}
              step={5}
              value={grainValue}
              onValueChange={(value) => setGrainValue(value)}
              handlerProps={{
                "data-height": "40",
                "data-background": "none",
              }}
              fillProps={{ "data-background": "neutral-light", "data-height": "40", "data-radius": "12", "data-opacity": "80" }}
              trackLeftProps={{ "data-background": "none" }}
              trackRightProps={{ "data-background": "none" }}
            />
</group>

             <group data-position="absolute" data-pointer-event="none" data-height="fit" data-left="0" data-top="0" data-width="auto" data-align="center" data-space-horizontal="15" data-justify="center">
              <text>Grain</text>
            </group>

             <group data-position="absolute" data-pointer-event="none"  data-height="fit" data-right="0" data-top="0" data-width="auto" data-align="center" data-space-horizontal="15" data-justify="center">
              <text>{grainValue}</text>
            </group>
          </group>

          <CustomSlider
            start={0}
            end={sizes.length - 1}
            value={sizeIndex}
            onValueChange={(value) => setSizeIndex(value)}
            label={sizes[sizeIndex]}
            trackRightProps={{ "data-opacity": "10" }}
          />

          <group
            data-space="3"
            data-background="text"
            data-length="300"
            data-radius="30"
            data-border=""
          >
            <group
              data-position="absolute"
              data-width="fit"
              data-left="0"
              data-top="0"
              data-space-horizontal="25"
              data-height="fit"
              data-align="center"
            >
              <TickComponent
                tickCount={20}
                majorEvery={5}
                emphasizeCenter={false}
                data-opacity="70"
                data-align="center"
                data-height="40"
                heights={{ minor: 8, major: 18, center: 30 }}
              ></TickComponent>
            </group>

            <CustomSlider
              // edgeGap={30}
              label="Exposure"
              showValueOnDrag
              start={0}
              end={360}
              step={5}
              value={exposureValue}
              onValueChange={(value) => setExposureValue(value)}
              handlerWidth={100}
              handlerProps={{
                "data-height": "40",
                "data-background": "context",
                "data-color": "text",
                "data-border": "outline",
              }}
              trackLeftProps={{ "data-background": "none" }}
              trackRightProps={{ "data-background": "none" }}
            />
          </group>

        </group>
      </group> */}

      {/* Tick variants demo (temporary) */}
      {/* <group data-gap="15" data-type="grid" data-grid-template="200">
        {[
          { label: "Default", props: { tickCount: 15 } },
          { label: "Major every 5", props: { tickCount: 21, majorEvery: 5 } },
          { label: "Major 10, mid 5", props: { tickCount: 41, majorEvery: 10, midEvery: 5 } },
          { label: "Major every 4, no center", props: { tickCount: 13, majorEvery: 4, emphasizeCenter: false } },
          { label: "No edges, no center", props: { tickCount: 15, emphasizeEdges: false, emphasizeCenter: false } },
        ].map(({ label, props }) => (
          <group
            key={label}
            data-background="adaptive-gray"
            data-radius="30"
            data-space="30"
            data-gap="20"
            data-direction="column"
          >
            <text >{label}</text>
            <TickComponent {...props} />
          </group>
        ))}
      </group> */}
    </group>
  );
};
export default RangeSlider;
