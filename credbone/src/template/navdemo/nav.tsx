import React from "react";
import { Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";
import RegularNavItems from "./RegularNavItems";
import SideNav from "./sideNav";
import StuckReporter from "../../components/StuckReporter";
import TemplatePageHeader from "../TemplatePageHeader";

const Landing: React.FC = () => {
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
          title="Navigation"
          description="Navigation bars allow movement between primary destinations in an
              app."
          // version="1.0.2"
          type="Pattern"
          descriptionProps={{ "data-length": "300" }}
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
                {...tabAttrs("BarsAndTiles")}
                data-interactive=""
                data-over-color="neutral"
                data-space-vertical="15"
                data-space-horizontal="30"
                to="./BarsAndTiles"
                data-align="center"
                data-direction="column"
              >
                <text data-weight="600" data-ellipsis="">
                  Bars & Tiles
                </text>
              </NavLink>
              <NavLink
                data-type="group"
                data-drag="none"
                data-width="auto"
                data-clip="tab-top"
                {...tabAttrs("SideBar")}
                data-interactive=""
                data-over-color="neutral"
                data-space-vertical="15"
                data-margin-left="-tab"
                data-space-horizontal="30"
                to="./SideBar"
                data-align="center"
                 data-direction="column"
              >
                <text data-weight="600" data-ellipsis="">
                  Sidebar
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
          data-contain=""
          data-wrap="no"
          data-fit="1"
          data-align="start"
        >
          <group>
            <Routes>
              <Route
                path="/"
                element={<Navigate replace to="BarsAndTiles" />}
              />

              <Route path="BarsAndTiles" element={<RegularNavItems />} />
              <Route path="SideBar" element={<SideNav />} />
            </Routes>
          </group>
        </group>
      </group>
    </>
  );
};
export default Landing;
