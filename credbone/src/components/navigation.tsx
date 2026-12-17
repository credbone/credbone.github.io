import React, { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import Ripple from "./Ripple";
import Tooltip from "./tooltip";

import { useNavContext } from "../components/NavProvider";

import { SvgHamburger, SvgPlus } from "./svg";
import {
  ArrowLeft,
  PencilRuler,
  PlusIcon,
  Search,
} from "lucide-react";
import { useCurrentHeader } from "./TitleUpdater";
import { useFontSize } from "./FontSizeProvider";

import { isIOS, isMacOs, isMobile } from "react-device-detect";
import Marquee from "./Marquee";
import Popover from "./popover";
import { links } from "../pages/tools/toolData";
import { ModalControls, openSearchModal } from "../pages/search/Searchshortcutlistener";
import { useModal } from "./Modal";
import { IconBookOpen, IconCube, IconGear, IconHomeAlternate } from "./icon/credIcons";

const isApple = isMacOs || isIOS;





const navItems = [
  { to: "", icon:   <IconHomeAlternate size={20}/>, label: "Home", type: "link" },
  {
    to: "/Components",
    icon:  <IconCube size={20} />,
    label: "Components",
    vertical: "true",
    adaptive: "desktop",
    type: "link",
  },
  {
    to: "/Components/Typography",
    icon: <IconCube size={20} />,
    label: "Components",
    adaptive: "mobile",
    type: "toggle",
  },
  { to: "/Components", type: "separator" },
  {
    to: "/Tools",
    icon: <PencilRuler size={20} />,
    label: "Tools & Resources",
    type: "link",
  },
  { to: "/About", icon: <IconBookOpen size={20} />, label: "About", type: "link" },

  {
    to: "/Settings",
    icon: <IconGear size={20} />,
    label: "Settings",
    type: "link",
  },
  {
    to: "/Search",
    icon: <Search size={20} />,
    label: "Search",
    hint: <>{isApple ? "⌘" : "Ctrl"} + K</>,
    type: "link",
  },
];

const Navigation: React.FC = () => {
  const location = useLocation(); // ✅ Use the hook, not window.location
  const isInTools = location.pathname.startsWith("/Tools/");

  const { isNavOpen, setIsNavOpen, buttonRef } = useNavContext();

    const { openModal, closeModal } = useModal();

  const handleNavToggle = () => {
    // event.stopPropagation(); // Prevents event from bubbling up
    setIsNavOpen(!isNavOpen);
  };
  const header = useCurrentHeader();

  return (
    <>
      <group data-gap="10" data-align="center" data-wrap="no">
        <Ripple>
          <group
            data-width="auto"
            data-shrink="no"
            data-over-color="neutral"
            data-interactive=""
            data-radius="30"
            data-contain=""
          >
            <group
              ref={buttonRef}
              className={isNavOpen ? "open" : ""}
              //  data-background={isNavOpen ? "main-background" : ""}
              data-color={isNavOpen ? "text" : ""}
              onClick={handleNavToggle}
              data-cursor="pointer"
              data-space="10"
              data-name="nav-item"
            >
              <group>
                <icon data-length="30">
                  <SvgHamburger />
                </icon>
              </group>
            </group>
          </group>
        </Ripple>
        <separator data-vertical=""></separator>

        <Ripple>
          <group
            data-length="50"
            data-interactive=""
            data-radius="30"
            data-height="50"
            data-contain=""
          >
            <NavLink
              data-drag="none"
              data-position="absolute"
              data-translate-vertical={isInTools ? "-100%" : ""}
              data-transition-prop="transform"
              data-duration="3"
              data-shrink="no"
              data-type="group"
              data-width="auto"
              data-space="10"
              data-align="center"
              data-contain=""
              to="/"
            >
              <group
                data-interact=""
                data-length="30"
                data-height="30"
                data-align="center"
                data-justify="center"
              >
                {/* <House size={20} /> */}
                <IconHomeAlternate size={20}/>
              </group>
              {/* <text data-name="dinamic-text" data-weight="600" data-space-horizontal="5">Home</text> */}
            </NavLink>

            <Popover
           
              bottomsheet
              bottomsheetProps={{
                "data-space": "0",
              }}
              data-radius="30"
              data-space="0"
              placement="bottom"
              data-contain=""
              data-elevation="2"
              content={(closePopover, isbottomSheet) => (
                <group
                  onClick={closePopover}
                  data-type="grid"
                  data-grid-template="100"
                  data-gap="1"
                  // data-length="360"
                  data-contain=""
                  data-radius-top="30"
                >
                  <NavLink
                    data-type="group"
                    to="/"
                    data-hide={isbottomSheet ? undefined : "true"}
                    data-align="center"
                    data-justify="center"
                    data-interactive=""
                    data-over-color="neutral"
                    data-cursor="pointer"
                  >
                    <group
                      data-drag="no"
                      data-radius="50"
                      data-align="center"
                      data-react="background"
                      data-interact=""
                      data-background="adaptive-gray"
                      data-space="20"
                      data-width="auto"
                    >
                      <group>
                        <ArrowLeft strokeWidth="1.5" />
                      </group>
                    </group>
                  </NavLink>
                  {links.map((link, index) => (
                    <group key={index} data-border="" >
                      <Ripple>
                        <group data-ink-color="neutral">
                          <NavLink
                            to={link.url}
                            data-type="group"
                            data-drag="none"
                            onClick={() => {
  navigator.vibrate?.(5);
  // rest of your logic
}}
                          >
                            {({ isActive }) => (
                              <group
                                data-space="10"
                                data-interactive=""
                                data-over-color="neutral"
                                data-background={
                                  isActive ? "adaptive-gray" : ""
                                }
                              >
                                {link.new === "true" && (
                                  <group
                                    data-background="red"
                                    data-space="3"
                                    data-position="absolute"
                                    data-width="auto"
                                    data-radius="5"
                                    data-right="20"
                                    data-top="20"
                                  ></group>
                                )}

                                <group
                                  data-contain=""
                                  data-space="15"
                                  data-width="auto"
                                  data-animation-name="appear-bottom"
                                  data-fill-mode="backwards"
                                  data-animation-duration={2 + index * 0.5}
                                  data-animation-timing="fancy"
                                  // data-name="nav-item"
                                  data-direction="column"
                                  data-gap="10"
                                >
                                  <group data-ratio="1:1" data-interact="">
                                    {link.content}
                                  </group>
                                  <group data-pointer-event="none">
                                    <Marquee auto={isActive}>
                                      <text
                                        data-ellipsis=""
                                        data-opacity={isActive ? "" : "40"}
                                        data-text-align="center"
                                      >
                                        {link.title}
                                      </text>
                                    </Marquee>
                                  </group>
                                </group>
                              </group>
                            )}
                          </NavLink>
                        </group>
                      </Ripple>
                    </group>
                  ))}
                </group>
              )}
            >
              <group
                data-cursor="pointer"
                data-drag="none"
                data-position="absolute"
                data-top="0"
                data-translate-vertical={isInTools ? "" : "100%"}
                data-transition-prop="transform"
                data-duration="3"
                data-shrink="no"
                data-type="group"
                data-width="auto"
                data-space="10"
                data-align="center"
                data-contain=""
                to="/Tools"
              >
                <group
                  data-interact=""
                  data-length="30"
                  data-height="30"
                  data-align="center"
                  data-justify="center"
                >
                  <PencilRuler size={20} />
                </group>
              </group>
            </Popover>
          </group>
        </Ripple>

        {header && (
          <>
            <separator data-vertical=""></separator>

            <group
              data-width="auto"
              data-space="10"
              data-align="center"
              data-contain=""
            >
              <text data-opacity="40" data-ellipsis="">
                {header}
              </text>
            </group>
          </>
        )}

<Ripple>
          {/* <NavLink
          data-shrink="no"
          data-position="right"
          data-align="center"
          data-type="group"
          data-width="auto"
          data-space="10"
          data-interactive=""
          data-radius="30"
          data-contain=""
       
          to="/Search"
        >
         
          <group
            data-interact=""
            data-length="30"
            data-height="30"
            data-align="center"
            data-justify="center"
          >
            <Search size={20} />
          </group>
        </NavLink> */}



          <group
          data-cursor="pointer"
          data-shrink="no"
          data-position="right"
          data-align="center"
          data-type="group"
          data-width="auto"
          data-space="10"
          data-interactive=""
          data-radius="30"
          data-contain=""
       //   data-name="nav-item"
         onClick={() => openSearchModal({ openModal: openModal as ModalControls["openModal"], closeModal })}
        >
          {/* <text data-name="dinamic-text" data-weight="600" data-space-horizontal="5">Search</text> */}
          <group
            data-interact=""
            data-length="30"
            data-height="30"
            data-align="center"
            data-justify="center"
          >
            <Search size={20} />
          </group>
        </group>


</Ripple>

            



      </group>
    </>
  );
};

const LeftNavigation: React.FC<{
  isSubNavOpen: boolean;
  onToggle: () => void;
}> = ({ isSubNavOpen, onToggle }) => {
  const context = useNavContext();

  if (!context) {
    throw new Error("LeftNavigation must be used within a NavProvider");
  }

  const { isNavOpen, setIsNavOpen } = context;

  const location = useLocation();
  const [indicatorTop, setIndicatorTop] = useState(0);
  const [indicatorHeight, setIndicatorHeight] = useState(0);
  const navRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  const { fontSize } = useFontSize();

  useEffect(() => {
    const updateIndicator = () => {
      const currentIndex = navItems.findIndex((item) => {
        // If `item.to` is missing, treat it as "Home" and check for empty path or "/"
        if (!item.to) {
          return location.pathname === "/" || location.pathname === "";
        }
        return location.pathname.startsWith(item.to);
      });

      if (currentIndex === -1) {
        // No matching item found; exit early
        return;
      }
      const activeItem = navRefs.current[currentIndex];

      if (activeItem) {
        const rect = activeItem.getBoundingClientRect();
        const parentRect = activeItem.parentElement?.getBoundingClientRect();
        const parentScrollTop = activeItem.parentElement?.scrollTop || 0;

        const top = rect.top - (parentRect?.top || 0) + parentScrollTop;
        const height = rect.height ?? 0;

        setIndicatorTop(top);
        setIndicatorHeight(height);
      }
    };

    if (document.fonts.ready) {
      document.fonts.ready.then(updateIndicator);
    } else {
      updateIndicator();
    }

    // Optional: Recalculate on window resize to handle responsive layouts
    window.addEventListener("resize", updateIndicator);

    const parentElement = navRefs.current[0]?.parentElement;
    let resizeObserver: ResizeObserver | null = null;

    if (parentElement) {
      resizeObserver = new ResizeObserver(() => updateIndicator());
      resizeObserver.observe(parentElement);
    }

    return () => {
      window.removeEventListener("resize", updateIndicator);
      if (resizeObserver && parentElement) {
        resizeObserver.unobserve(parentElement);
      }
    };
  }, [location.pathname, fontSize]);

  const handleItemClick = () => {
    setIsNavOpen(false);
  };

  return (
    <>
      {navItems.map((item, index) =>
        item.type === "toggle" ? (
          // Custom markup for "adaptive: mobile"
          <group
            key={index}
            data-background={isSubNavOpen ? "main" : ""}
            data-color={isSubNavOpen ? "main-text" : ""}
            data-width="auto"
            data-name="nav-item"
            data-radius="15"
            data-contain=""
            data-interactive=""
            data-adaptive={item.adaptive}
            onClick={onToggle}
            data-cursor="pointer"
          >
            <group>
              <Ripple>
                <group
                  data-align="center"
                  data-space="10"
                  data-gap="10"
                  data-wrap="no"
                  data-adaptive-direction={item.vertical ? "column" : ""}
                >
                  <group
                    data-length="30"
                    data-interact=""
                    data-height="30"
                    data-align="center"
                    data-justify="center"
                  >
                    {item.icon}
                  </group>
                  <text
                    data-adaptive={
                      item.vertical ? "vertical-state" : "open-state"
                    }
                    data-ellipsis=""
                  >
                    {item.label}
                  </text>
                  <group data-width="auto" data-position="right">
                    <icon data-length="30" data-opacity="40">
                      {/* <SvgPlus/> */}
                      <PlusIcon size={20} strokeWidth={1.5} />
                    </icon>
                  </group>
                  {item.vertical === "true" && (
                    <group data-width="auto"></group>
                  )}
                </group>
              </Ripple>
            </group>
          </group>
        ) : item.type === "separator" ? (
          <group key={index}>
            <separator
              data-interval="10"
              data-duration="2.25"
              data-transition-prop="margin"
              data-horizontal=""
            ></separator>
          </group>
        ) : (
          <NavLink
            aria-label={item.label}
            key={index}
            to={item.to}
            data-adaptive={item.adaptive}
            ref={(el: HTMLAnchorElement | null) =>
              (navRefs.current[index] = el)
            }
            data-type="group"
            data-width="auto"
            data-name="nav-item"
            data-radius="15"
            data-contain=""
            data-interactive=""
            // className={({ isActive }) => isActive ? 'active' : ''}
            onClick={handleItemClick} // Close the nav on item click
          >
            <Tooltip
              data-gap="10"
              motion="zoom"
              placement="right"
              disabled={isNavOpen || Boolean(item.vertical)}
              content={
                <>
                  <text>{item.label}</text>
                  {item.hint && <text data-opacity="40"> {item.hint}</text>}
                </>
              }
            >
              <group>
                <Ripple>
                  <group
                    data-align="center"
                    data-space="10"
                    data-gap="10"
                    data-wrap="no"
                    data-adaptive-direction={item.vertical ? "column" : ""}
                  >
                    <group
                      data-interact=""
                      data-length="30"
                      data-height="30"
                      data-align="center"
                      data-justify="center"
                    >
                      {item.icon}
                    </group>
                    <text
                      data-adaptive={
                        item.vertical ? "vertical-state" : "open-state"
                      }
                      data-ellipsis=""
                    >
                      {item.label}
                    </text>

                    {item.hint && !isMobile && (
                      <group
                        data-space-horizontal="10"
                        data-width="auto"
                        data-position="right"
                        data-opacity={isNavOpen ? "40" : "0"}
                      >
                        <text>{item.hint}</text>
                      </group>
                    )}
                    {item.vertical === "true" && (
                      <group data-width="auto"></group>
                    )}
                  </group>
                </Ripple>
              </group>
            </Tooltip>
          </NavLink>
        ),
      )}

      <group
        //data-timing="fancy"
        data-name="vertical-indicator"
        data-position="absolute"
        data-background="main-color-font"
        style={{
          transform: `translateY(${indicatorTop}px)`,
          height: `${indicatorHeight}px`,
        }}
      ></group>
    </>
  );
};

export { Navigation, LeftNavigation };
