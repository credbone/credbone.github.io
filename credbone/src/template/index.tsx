import React, { useEffect, useRef, useState } from "react";

import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Colors from "./../template/Colors";
import Layout from "./../template/layout";

import Icons from "./../template/icons";
// import "./../styles/demo.css";

import Buttons from "./buttons";
import Typeface from "./typeface";
import Landing from "./navdemo/nav";

import CheckboxSwitchers from "./CheckboxSwitchers";
import InputsAndForms from "./InputsAndForms";

import TooltipPopover from "./TooltipPopover";
import Cards from "./Cards";
import Miscellaneous from "./Miscellaneous";
import { isDesktop } from "react-device-detect";

import Dashboard from "./Dashboard";
import Modal from "./Modal";
import VerticalSubNav from "../pages/navigation/verticalSubNav";

import QuickDemos from "./quickDemos";
import CarouselPage from "./Carousel";
import TiltedCardPage from "./TiltedCard";
import MarqueePage from "./Marquee";
import CountPage from "./Count";
import Overview from "./Overview";
import Snackbar from "./Snackbar";
import RangeSlider from "./RangeSlider";
import Divider from "./divider";
import BottomNav from "../pages/navigation/bottomNav";
import Motion from "./Motion";


// Matches the page's data-space="30" so a section lands with breathing room
const SECTION_SCROLL_OFFSET = 30;

const Template: React.FC = () => {
  const location = useLocation();
  const viewRef = useRef<HTMLDivElement>(null);

  const [isSubNavOpen, setIsNavOpen] = useState(true); // Lift the state up to the parent
  // const toggleNav = () => setIsNavOpen((prev) => !prev); // Function to toggle
  const closeNav = () => setIsNavOpen(false);
  // const navRef = useRef<HTMLDivElement | null>(null);
  // const toggleBtnRef = useRef<HTMLDivElement | null>(null);

  // useEffect(() => {
  //   const handleOutsideClick = (event: MouseEvent) => {
  //     const target = event.target as HTMLElement;

  //     if (
  //       navRef.current &&
  //       toggleBtnRef.current &&
  //       !navRef.current.contains(target) &&
  //       !toggleBtnRef.current.contains(target)
  //     ) {
  //       setIsNavOpen(false);
  //     }
  //   };

  //   if (isSubNavOpen) {
  //     document.addEventListener("click", handleOutsideClick);
  //   } else {
  //     document.removeEventListener("click", handleOutsideClick);
  //   }

  //   return () => document.removeEventListener("click", handleOutsideClick);
  // }, [isSubNavOpen]);

// Scroll to top on page change, or to the #section in the hash (search deep links).
// location.key re-runs it when the same section link is followed again.
useEffect(() => {
  const view = viewRef.current;
  if (!view) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior: ScrollBehavior = isDesktop && !reduceMotion ? "smooth" : "auto";
  const id = decodeURIComponent(location.hash.slice(1));

  if (!id) {
    view.scrollTo({ top: 0, behavior });
    return;
  }

  // Wait two frames so the routed page has rendered and laid out
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      const target = view.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`);
      if (!target) {
        view.scrollTo({ top: 0, behavior });
        return;
      }
      const top =
        target.getBoundingClientRect().top - view.getBoundingClientRect().top + view.scrollTop - SECTION_SCROLL_OFFSET;
      view.scrollTo({ top: Math.max(0, top), behavior });
    });
  });

  return () => cancelAnimationFrame(frame);
}, [location.pathname, location.hash, location.key]);

  return (
    <>
      <view data-vertical="" data-border="none">
        {/* <group data-adaptive-order="2">
          <group
            data-index="3"
            data-scroll-mask="false"
            data-elevation="1"
            data-background="main-background"
            data-contain=""
            data-shrink="no"
          >
            <Scroll wheelEnabled={true} arrowInset="15">
              <SubNavigation />
            </Scroll>
          </group>
        </group> */}

<group data-width="auto" data-adaptive="desktop" data-wrap="no">
<VerticalSubNav
          isOpen={isSubNavOpen}
          onClose={closeNav}
          // navRef={navRef}
        />
        <group data-space-vertical="30" data-width="auto" ><separator data-vertical="" data-height="fit"></separator></group>
</group>

        <group data-scroll="" data-scrollbar-gutter="stable" data-align="start" ref={viewRef}>
          <group data-max-length="1200">
            <Routes>
            
              <Route path="/" element={<Navigate replace to="Overview" />} />
              <Route path="Overview" element={<Overview />} />
              <Route path="Typography" element={<Typeface />} />
              <Route path="Icons" element={<Icons />} />
              <Route path="Buttons" element={<Buttons />} />
              <Route path="CheckboxSwitchers" element={<CheckboxSwitchers />} />
              <Route path="Colors" element={<Colors />} />
              <Route path="DividerAndSpace" element={<Divider />} />
              <Route path="Layout" element={<Layout />} />
              <Route path="Motion" element={<Motion />} />

              <Route path="Navigation/*" element={<Landing />} />
             

              <Route path="TextField/*" element={<InputsAndForms />} />
              <Route path="InputsAndForms/*" element={<Navigate replace to="/Components/TextField" />} />
              <Route path="RangeSlider" element={<RangeSlider />} />

              <Route path="TooltipAndPopover" element={<TooltipPopover />} />
              <Route path="Snackbar" element={<Snackbar />} />
              <Route path="CardsAndList" element={<Cards />} />
              <Route path="Miscellaneous" element={<Miscellaneous />} />
              <Route path="Dashboard" element={<Dashboard />} />
              <Route path="Modal" element={<Modal />} />
              <Route path="QuickDemos" element={<QuickDemos/>} />
              <Route path="Carousel" element={<CarouselPage />} />
              <Route path="TiltedCard" element={<TiltedCardPage />} />
              <Route path="Marquee" element={<MarqueePage />} />
              <Route path="Count" element={<CountPage />} />

            </Routes>

            <BottomNav/>
            <group data-height="300">
            
</group>





          </group>

          {/* <StuckReporter>
            {(isSticky) => (
              <group
                data-print="hide"
                data-index="3"
                data-left="30"
                data-sticky="bottom"
                data-width="auto"
                data-space-bottom="30"
                data-adaptive="mobile"
              >
                <group data-width="auto">
                  <Ripple>
                    <group
                      onClick={toggleNav}
                      data-contain=""
                      data-width="auto"
                      data-height={isSticky ? "60" : "50"}
                      data-radius={isSticky ? "30" : "10"}
                      data-background="context"
                      data-cursor="pointer"
                      data-shrink="no"
                      data-elevation={isSticky ? "6" : "1"}
                      data-interactive=""
                      data-align="center"
                      data-wrap="no"
                      data-space={isSticky ? "0" : "15"}
                      data-gap={isSticky ? "0" : "15"}
                    >
                      <group data-length={isSticky ? "60" : "20"}>
                        <icon data-position="center">left_panel_open</icon>
                      </group>

                      <separator
                        data-vertical=""
                        data-visibility={isSticky ? "hidden" : ""}
                      ></separator>

                      <text
                        data-weight="600"
                        data-duration=".225"
                        data-opacity={isSticky ? "0" : ""}
                        data-transition-prop="font-size"
                        data-text-size={isSticky ? "0" : ""}
                      >
                        Open Panel
                      </text>
                    </group>
                  </Ripple>
                </group>
              </group>
            )}
          </StuckReporter> */}

          {/* <group data-height="120" data-adaptive="mobile"></group> */}
        </group>
      </view>
    </>
  );
};

export default Template;
