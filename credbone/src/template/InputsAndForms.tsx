import React from "react";
import { Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";

import StuckReporter from "../components/StuckReporter";
import TemplatePageHeader from "./TemplatePageHeader";
import InputsBasics from "./inputsdemo/InputsBasics";
import InputsVariants from "./inputsdemo/InputsVariants";

const InputsAndForms: React.FC = () => {
  const { pathname } = useLocation();
  const tabAttrs = (path: string) => {
    const isActive = pathname.endsWith(`/${path}`);
    return {
      "data-background": isActive ? "text" : undefined,
      "data-color": isActive ? "main-background" : undefined,
      "data-index": isActive ? "2" : undefined,
    };
  };

  return (
    <>
      <group data-height="30"></group>
      <group data-direction="column" data-space-horizontal="30">
        <TemplatePageHeader
          title="Text Field"
          description="Text fields let people enter and edit text. Explore the basics
          and variants with icons, prefixes, suffixes and actions."
          version="1.8.0"
          type="Component"
          descriptionProps={{ "data-length": "500" }}
        />
      </group>

      <group data-height="10"></group>

      <StuckReporter>
        {(isSticky) => (
          <group
            data-direction="column"
            data-space-horizontal={isSticky ? "15" : "30"}
            data-transition-prop="padding"
            data-duration=".125"
            data-sticky="top"
            data-background="main-background"
          >
            <group data-height="20"></group>
            <group
              data-space-horizontal="20"
              data-wrap="no"
              data-scroll=""
              data-scrollbar="none"
            >
              <NavLink
                data-type="group"
                data-drag="none"
                data-width="auto"
                data-clip="tab-top"
                {...tabAttrs("Basics")}
                data-interactive=""
                data-space-vertical="15"
                data-space-horizontal="30"
                to="./Basics"
                data-align="center"
                data-direction="column"
                data-over-color="neutral"
              >
                <text data-weight="600" data-ellipsis="">
                  Basics
                </text>
              </NavLink>
              <NavLink
                data-type="group"
                data-drag="none"
                data-width="auto"
                data-clip="tab-top"
                {...tabAttrs("Variants")}
                data-interactive=""
                data-space-vertical="15"
                data-margin-left="-tab"
                data-space-horizontal="30"
                to="./Variants"
                data-align="center"
                data-direction="column"
                data-over-color="neutral"
              >
                <text data-weight="600" data-ellipsis="">
                  Variants
                </text>
              </NavLink>
            </group>

            <group data-background="text" data-height="1"></group>
          </group>
        )}
      </StuckReporter>

      <group data-align="start">
        <group
          data-space="30"
          data-gap="30"
          data-direction="column"
          data-shrink="0"
         // data-contain=""
          data-wrap="no"
          data-fit="1"
          data-align="start"
        >
          <group>
            <Routes>
              <Route path="/" element={<Navigate replace to="Basics" />} />
              <Route path="Basics" element={<InputsBasics />} />
              <Route path="Variants" element={<InputsVariants />} />
            </Routes>
          </group>
        </group>
      </group>
    </>
  );
};
export default InputsAndForms;
