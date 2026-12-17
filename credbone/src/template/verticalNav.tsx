import Ripple from "../components/Ripple";
import { SvgHamburgerToLeft } from "../components/svg";
import React, { useState, useEffect, useRef } from "react";
import Tooltip from "../components/tooltip";
import { LeftNavigation } from "../components/navigation";
import buildInfo from "../buildInfo.json";
import ThemeToggle from "../components/themeToggle";
import Popover from "../components/popover";
//import ThemeIcon from "../components/ThemeIcon";

import ThemeIcon from "../components/ThemeIcon";
import { useSnackbar } from "../components/snackbar/SnackbarContainer";

import { useNavContext } from "../components/NavProvider";
import VerticalSubNav from "../pages/navigation/verticalSubNav";


import { IconInfo } from "../components/icon/credIcons";

const VerticalNav: React.FC<React.HTMLProps<HTMLDivElement>> = (props) => {
  const [isSubNavOpen, setSubNavOpen] = useState(false); // Lift the state up to the parent
  const toggleNav = () => setSubNavOpen((prev) => !prev); // Function to toggle
  const closeNav = () => setSubNavOpen(false);

  const { isNavOpen, setIsNavOpen, navRef, toggleRef  } = useNavContext();
  //const navRef = useRef<HTMLDivElement>(null);

    const dimRef = useRef<HTMLDivElement>(null);

  const handleNavToggle = () => {
    setIsNavOpen(!isNavOpen);
  };

  // const handleClickOutside = (event: MouseEvent) => {
    
  //   if (navRef.current && !navRef.current.contains(event.target as Node)) {
  //     setIsNavOpen(false);
  //   }
  // };

  // useEffect(() => {
  //   document.addEventListener("click", handleClickOutside);
  //   return () => {
  //     document.removeEventListener("click", handleClickOutside);
  //   };
  // }, []);

  const { addSnackbar } = useSnackbar();

  const targetTapCount = 8; // Number of taps to trigger alert
  const timeout = 1000; // Timeout in milliseconds to reset tap count
  const [tapCount, setTapCount] = useState(0);
  const [showCounter, setShowCounter] = useState(false);



const startXRef = useRef<number | null>(null);
const startYRef = useRef<number | null>(null);
const deltaRef = useRef<number>(0);
const axisRef = useRef<"x" | "y" | null>(null);
const THRESHOLD = 100;

useEffect(() => {
  const el = navRef.current;
  const dim = dimRef.current;
  if (!el) return;

  const onTouchStart = (e: TouchEvent) => {

  const startX = e.touches[0].clientX;
  if (startX > window.innerWidth - 30) return;

    startXRef.current = startX;
    startYRef.current = e.touches[0].clientY;
    deltaRef.current = 0;
    axisRef.current = null;
    el.style.transitionDuration = "0s";
  };

const onTouchMove = (e: TouchEvent) => {
  if (startXRef.current === null || startYRef.current === null) return;

  const deltaX = startXRef.current - e.touches[0].clientX;
  const deltaY = Math.abs(e.touches[0].clientY - startYRef.current);

  if (axisRef.current === null) {
    if (Math.abs(deltaX) > deltaY) axisRef.current = "x";
    else axisRef.current = "y";
  }

  if (axisRef.current === "x" && deltaX > 0) {
    if (e.cancelable) e.preventDefault();

    if (deltaRef.current < THRESHOLD && deltaX >= THRESHOLD) {
      navigator.vibrate?.(10);
    }

    deltaRef.current = deltaX;
    el.style.transform = `translateX(-${deltaX}px)`;
    dim!.style.opacity = String(Math.max(0, 1 - deltaX / 300));
  }
};



const onDimTouchStart = (e: TouchEvent) => {

  const startX = e.touches[0].clientX;
  if (startX > window.innerWidth - 30) return;

    startXRef.current = startX;
  deltaRef.current = 0;
  el.style.transitionDuration = "0s";
  dim!.style.transitionDuration = "0s";
};

const onDimTouchMove = (e: TouchEvent) => {
  if (startXRef.current === null) return;
  const deltaX = startXRef.current - e.touches[0].clientX;


        if (deltaRef.current < THRESHOLD && deltaX >= THRESHOLD) {
      navigator.vibrate?.(10);
    }

  if (deltaX > 0) {
    if (e.cancelable) e.preventDefault();
    deltaRef.current = deltaX;
    el.style.transform = `translateX(-${deltaX}px)`;
    dim!.style.opacity = String(Math.max(0, 1 - deltaX / 300));
  }
};
  

  const onTouchEnd = () => {
    if (deltaRef.current >= THRESHOLD) {
      setIsNavOpen(false);
    }

      if (dim) {                          // ← add
    dim.style.opacity = "";
    dim.style.transitionDuration = "";
  } 
    el.style.transform = "";
    el.style.transitionDuration = "";
    startXRef.current = null;
    startYRef.current = null;
    deltaRef.current = 0;
    axisRef.current = null;
  };

el.addEventListener("touchstart", onTouchStart, { passive: true });
el.addEventListener("touchmove", onTouchMove, { passive: false });
el.addEventListener("touchend", onTouchEnd);

if (dim) {
  dim.addEventListener("touchstart", onDimTouchStart, );
  dim.addEventListener("touchmove", onDimTouchMove, );
  dim.addEventListener("touchend", onTouchEnd);
}

return () => {
  el.removeEventListener("touchstart", onDimTouchStart);
  el.removeEventListener("touchmove", onDimTouchMove);
  el.removeEventListener("touchend", onTouchEnd);

  if (dim) {
    dim.removeEventListener("touchstart", onTouchStart);
    dim.removeEventListener("touchmove", onTouchMove);
    dim.removeEventListener("touchend", onTouchEnd);
  }
};
}, [setIsNavOpen]);


  // Reset tap count after the timeout
  useEffect(() => {
    if (tapCount > 0) {
      const timer = setTimeout(() => {
        setTapCount(0);
        setShowCounter(false); // Hide counter on reset
      }, timeout);
      return () => clearTimeout(timer);
    }
  }, [tapCount]);

  // Handle tap on the element
  const handleTap = () => {
    if (tapCount + 1 === targetTapCount) {
      if (isNavOpen) {
        handleNavToggle();
      }
      addSnackbar(
        <group data-align="center" data-gap="5">
          <text data-ellipsis="">Build Date & Time</text>

          <text data-ellipsis="" data-weight="700">
            {buildInfo.buildDateTime}
          </text>
        </group>,
        3000,
        "theme-picker",
        true
      );
      setTapCount(0);
      setShowCounter(false); // Hide counter after reaching the goal
    } else {
      setTapCount(tapCount + 1);
      setShowCounter(true); // Show counter on first tap
    }
  };

  return (
    <>
      <group
        ref={dimRef}
        data-position="absolute"
        data-background="dim"
        data-height="fit"
        data-index="102"
        data-visibility={isNavOpen ? "visible" : "hidden"}
        data-adaptive="mobile"

                //         data-animation-name={isNavOpen ? "tooltip" : undefined}
                // data-fill-mode="backwards"
                // data-animation-duration="3.75"

      ></group>
      <group
      
        ref={navRef}
        data-placement="left"
        data-shrink="no"
        data-name="side_nav"
      //  data-radius={isNavOpen ? "25-desktop" : "20-desktop"}
    //    data-float="30-desktop"
        data-margin-right="0"
        data-background="main-background"
        data-expanded={isNavOpen ? "open" : "close"}
        data-sub-expanded={isSubNavOpen ? "open" : "close"}
        //data-width="auto"
        //data-length={isNavOpen ? "300" : "70"}
        data-height="fit"
        //data-elevation={isNavOpen ? "2" : ""}
     //   data-border=""
        data-index="104"
        data-align="start"
        data-wrap="no"
        //data-direction="column"
        data-contain=""
        
        
       // data-transition-prop="border-radius"
        {...props}
      >
        <group
        
          // data-length={isSubNavOpen ? "70" : "fit"}
          data-name="side_nav-inner"
          data-height="fit"
          data-scroll=""
          data-scrollbar="none"
          data-direction="column"
         // data-border=""
          data-index="2"
          data-overscroll-behavior="contain"
        >
          <group
         // data-delay={isNavOpen ? "2.25" : "0"}
             data-name="side_nav-wrapper"
            data-height="autofit"
            data-weight="600"
           // data-space={isNavOpen && !isSubNavOpen ? "20" : "10"}

            data-space="20"
           // data-special-space={isSubNavOpen ? "10" : undefined}



            data-direction="column"
            data-gap="5"
            data-duration="2.25"
            
            data-transition-prop="padding"
          >
            <Tooltip
              motion="zoom"
              placement="right"
              disabled={isNavOpen}
              content="Open"
            >
              <group data-adaptive="desktop">
                <Ripple>
                  <group
                    className={isNavOpen ? "open" : ""}
                    data-name="side_nav_switch"
                    onClick={handleNavToggle}
                    data-contain=""
                    data-cursor="pointer"
                    data-interactive=""
                    data-space="10"
                    data-gap="10"
                    data-radius="15"
                    data-align="center"
                    data-wrap="no"
                  >
                    <icon data-length="30">
                      <SvgHamburgerToLeft />
                    </icon>
                    <text data-ellipsis="" data-adaptive="open-state">
                      Close
                    </text>
                  </group>
                </Ripple>
              </group>
            </Tooltip>
            <separator
              data-horizontal=""
              data-interval="10"

               data-duration="2.25"
            data-transition-prop="margin"

              data-adaptive="desktop"
            ></separator>
            <LeftNavigation isSubNavOpen={isSubNavOpen} onToggle={toggleNav} />






            <Popover
            
              data-width="auto"
              data-space="5"
              data-radius="20"
              content={isSubNavOpen && isNavOpen ? <group ref={toggleRef} data-option-radius="15"> <ThemeToggle /></group> : ""}
            >

<group            data-position="bottom" data-option-radius="15"      data-adaptive="mobile">
{isSubNavOpen ? 
                
               
<>
<Ripple>
                  <group
            
                data-cursor="pointer"
                data-interactive="color"
              
                data-contain=""
                data-space="10"
                data-gap="10"
                data-radius="15"
                data-align="center"
                data-wrap="no"

                

              >
                <ThemeIcon /> </group>
</Ripple>
</>

: <ThemeToggle /> }
</group>


            </Popover>


            <Popover
            data-radius="20"
              data-width="auto"
              data-space="5"
              data-option-radius="15"
              content={isNavOpen ? "" : <ThemeToggle />}
            >
              <group
              
                data-position="bottom"
              //  data-background="red"
                data-contain=""

                data-align="center"
                data-wrap="no"
                data-adaptive="desktop"
              //  data-background="red"
                data-option-radius="15"
              >
                {isNavOpen ? <ThemeToggle /> : <>
                
                <Ripple>
                  <group data-cursor="pointer"  data-contain="" data-interactive="color" data-space="10" data-gap="10"  data-radius="15"><ThemeIcon /></group>
                </Ripple>
                </>}
                {/* {isSubNavOpen && isNavOpen ? <ThemeIcon /> : isNavOpen ? <ThemeToggle /> : <ThemeIcon />} */}
              </group>
            </Popover>


            <separator
              data-horizontal=""
                            data-interval="10"

               data-duration="2.25"
            data-transition-prop="margin"
        //      data-adaptive="desktop"
            ></separator>
            <Tooltip
              motion="zoom"
              placement="right"
              disabled={isNavOpen}
              content={
                <group data-align="center" data-gap="10" data-wrap="no">
                  <text data-ellipsis="">Version</text>
                  <separator data-vertical="" data-height="20"></separator>

                  <text data-weight="700">{buildInfo.version}</text>
                </group>
              }
            >
<group>
  <Ripple>
                  <group
           //     data-adaptive="desktop"
                data-cursor="pointer"
                data-interactive=""
                data-contain=""
                data-space="10"
                data-gap="10"
                data-radius="15"
                data-align="center"
                data-wrap="no"
                onClick={handleTap}
              >
                <group data-length="30" data-interact="" data-height="30" data-align="center" data-justify="center">
               <IconInfo size={20}/>
                </group>
                <group
                  data-align="center"
                  data-adaptive="open-state"
                  data-gap="10"
                  data-wrap="no"
                >
                  <text data-ellipsis="">Version</text>
                  <separator data-vertical="" data-height="20"></separator>

                  <text data-weight="700">{buildInfo.version}</text>

                  {showCounter && (
                    <text
                      data-space-horizontal="10"
                      data-position="right"
                      data-animation-name="appear-bottom"
                      data-fill-mode="backwards"
                      data-animation-duration="2"
                    >
                      {targetTapCount - tapCount}
                    </text>
                  )}
                </group>
              </group>
  </Ripple>
</group>
            </Tooltip>







          </group>
        </group>

<group data-adaptive="sub-open-state" data-space-vertical="30" data-height="fit" data-width="auto">
  <separator data-vertical="" data-height="fit"></separator>
</group>

        <group
          data-width="auto"
          data-adaptive="mobile"
          data-height="fit"
          data-index="1"
          data-wrap="no"
          data-contain=""
        >
          <VerticalSubNav
            isOpen={isSubNavOpen}
            onClose={closeNav}
            // navRef={navRef}
          />

        </group>




      </group>

      <group
        data-name="side_nav-space"
        data-length="90"
        data-adaptive="desktop"
      ></group>
    </>
  );
};

export default VerticalNav;
