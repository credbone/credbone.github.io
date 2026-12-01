import React, {
  useState,
  useRef,
  useEffect,
  CSSProperties,
  ReactNode,
} from "react";
import ReactDOM from "react-dom";
import { isMobile } from "react-device-detect";
import { useLocation } from "react-router-dom";

// Dispatch on window to close every open popover (e.g. when a drag starts)
export const POPOVER_DISMISS_EVENT = "popover-dismiss";

interface PopoverProps {
// scrollRef: attach it to the group that scrolls, when that isn't the frame itself (e.g. so
// the sheet's handle above the frame isn't clipped). Swipe-to-close reads its scroll position
content:
  | ReactNode
  | ((
      closePopover: () => void,
      isBottomSheet: boolean,
      scrollRef: React.RefObject<HTMLDivElement>,
    ) => ReactNode);
  children: React.ReactNode;
  placement?: "top" | "bottom" | "left" | "right" | "auto" | "middle" | "align-selected" | "mouse";
  hideOnScroll?: boolean;
  containerId?: string;
  trigger?: "click" | "contextmenu";
  onOpenChange?: (isOpen: boolean) => void;
  open?: boolean; // ← NEW: optional controlled mode
  bottomsheet?: boolean;
  dim?: boolean;
  bottomsheetProps?: React.HTMLAttributes<HTMLElement> & Record<string, string>;
}

const Popover: React.FC<PopoverProps> = ({
  content,
  children,
  placement = "top",
  hideOnScroll = true,
  containerId = "popover-container",
  trigger = "click",
  onOpenChange,
  open,
  bottomsheet = false,
  bottomsheetProps,
  dim=true,
  ...rest
}) => {
  const isControlled = open !== undefined; // ← NEW

  const [internalVisible, setInternalVisible] = useState(false);
  const isVisible = isControlled ? open : internalVisible; // ← NEW: use prop if controlled

  // Unified setter — always fires onOpenChange, only updates internal state if uncontrolled
  const setIsVisible = (value: boolean) => {
    // ← NEW
    if (!isControlled) setInternalVisible(value);
    onOpenChange?.(value);
  };

  const [popoverPosition, setPopoverPosition] = useState<CSSProperties>({});
  const [clickPosition, setClickPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const childRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let container = document.getElementById(containerId);
    if (!container) {
      container = document.createElement("div");
      container.id = containerId;
      document.body.appendChild(container);
    }
  }, [containerId]);

  // Set by a React mousedown on the popover. React events bubble through
  // portals, so a press inside a nested popover also marks its parent.
  const reactInsideRef = useRef(false);
  const interactionInsideRef = useRef(false);

  const handleMouseDown = (event: MouseEvent) => {
    interactionInsideRef.current =
      reactInsideRef.current ||
      popoverRef.current?.contains(event.target as Node) ||
      childRef.current?.contains(event.target as Node) ||
      false;
    reactInsideRef.current = false;
  };

  const handleDocumentClick = (event: MouseEvent) => {
    if (
      !interactionInsideRef.current &&
      !(popoverRef.current?.contains(event.target as Node) || false) &&
      !(childRef.current?.contains(event.target as Node) || false)
    ) {
      setIsVisible(false);
    }
    interactionInsideRef.current = false;
  };

  const handleDocumentContextMenu = (event: MouseEvent) => {
    if (
      popoverRef.current &&
      !popoverRef.current.contains(event.target as Node) &&
      childRef.current &&
      !childRef.current.contains(event.target as Node)
    ) {
      setIsVisible(false);
    }
  };

  useEffect(() => {
    if (isVisible) {
      document.addEventListener("contextmenu", handleDocumentContextMenu);
    } else {
      document.removeEventListener("contextmenu", handleDocumentContextMenu);
    }
    return () => {
      document.removeEventListener("contextmenu", handleDocumentContextMenu);
    };
  }, [isVisible]);

  const handleResize = () => setIsVisible(false);
  const handleDismiss = () => setIsVisible(false);

  const handleScroll = (event: Event) => {
    if (hideOnScroll) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        childRef.current &&
        !childRef.current.contains(event.target as Node)
      ) {
        setIsVisible(false);
      }
    }
  };

  const calculatePosition = () => {
    if (!childRef.current || !popoverRef.current) return {};

    const targetRect = childRef.current.getBoundingClientRect();
    const popoverRect = popoverRef.current.getBoundingClientRect();
    const position: CSSProperties = {};

    const spaceAbove = targetRect.top;
    const spaceBelow = window.innerHeight - targetRect.bottom;
    const fitTop = spaceAbove >= popoverRect.height + 10;
    const fitBottom = spaceBelow >= popoverRect.height + 10;

    // Center of the [data-selected="true"] item from the popover's top edge.
    // Layout offsets, because items may still be animating in with a transform
    const getSelectedCenter = () => {
      const popover = popoverRef.current;
      const item = popover?.querySelector<HTMLElement>('[data-selected="true"]');
      if (!popover || !item) return null;

      let center = item.offsetHeight / 2;
      let el: HTMLElement | null = item;
      while (el && el !== popover) {
        center += el.offsetTop;
        el = el.offsetParent as HTMLElement | null;
        center += el?.clientTop ?? 0;
      }
      return center;
    };

    const determinePosition = (placement: string) => {
      switch (placement) {
        case "bottomsheet":
  position.bottom = 0;
  position.left = Math.max(0, window.innerWidth / 2 - popoverRect.width / 2);
  position.right = Math.max(0, window.innerWidth / 2 - popoverRect.width / 2);
  break;
        case "top":
          position.top = Math.max(10, targetRect.top - popoverRect.height + 10);
          position.left = Math.max(
            10,
            Math.min(
              targetRect.left + targetRect.width / 2 - popoverRect.width / 2,
              window.innerWidth - popoverRect.width - 10,
            ),
          );
          break;
        case "bottom":
          position.top = Math.min(
            window.innerHeight - popoverRect.height - 10,
            targetRect.bottom - 10,
          );
          position.left = Math.max(
            10,
            Math.min(
              targetRect.left + targetRect.width / 2 - popoverRect.width / 2,
              window.innerWidth - popoverRect.width - 10,
            ),
          );
          break;
        case "left":
          position.top = Math.max(
            10,
            Math.min(
              targetRect.top + targetRect.height / 2 - popoverRect.height / 2,
              window.innerHeight - popoverRect.height - 10,
            ),
          );
          position.left = Math.max(
            10,
            targetRect.left - popoverRect.width - 10,
          );
          break;
        case "right":
          position.top = Math.max(
            10,
            Math.min(
              targetRect.top + targetRect.height / 2 - popoverRect.height / 2,
              window.innerHeight - popoverRect.height - 10,
            ),
          );
          position.left = Math.min(
            window.innerWidth - popoverRect.width - 10,
            targetRect.right + 10,
          );
          break;
        case "middle":
          position.width = targetRect.width - 20;
          position.top = Math.max(
            10,
            Math.min(
              targetRect.top - popoverRect.height / 2 + 10,
              window.innerHeight - popoverRect.height - 10,
            ),
          );
          position.left = Math.max(
            10,
            Math.min(
              targetRect.left + 10,
              window.innerWidth - targetRect.width - 10,
            ),
          );
          break;
        // Like "middle", but with the selected item over the trigger's center
        case "align-selected": {
          determinePosition("middle");
          // Measure at the final width, text may wrap in it
          popoverRef.current!.style.width = `${position.width}px`;
          const selectedCenter = getSelectedCenter();
          if (selectedCenter === null) break;
          position.top = Math.max(
            10,
            Math.min(
              targetRect.top + targetRect.height / 2 - selectedCenter,
              window.innerHeight - popoverRef.current!.offsetHeight - 10,
            ),
          );
          break;
        }
        case "mouse":
          if (clickPosition) {
            position.top = Math.max(
              10,
              clickPosition.y - popoverRect.height - 10,
            );
            position.left = Math.max(
              10,
              Math.min(
                clickPosition.x - popoverRect.width / 2,
                window.innerWidth - popoverRect.width - 10,
              ),
            );
          }
          break;
        default:
          break;
      }
    };

    
if (isBottomSheet) {
  determinePosition("bottomsheet");
} else if (placement === "auto") {
  determinePosition(fitTop ? "top" : "bottom");
} else {
  determinePosition(placement);
}

    return position;
  };

  useEffect(() => {
    if (isVisible) {
      const position = calculatePosition();
      setPopoverPosition(position);
      document.addEventListener("mousedown", handleMouseDown);
      document.addEventListener("click", handleDocumentClick);
      window.addEventListener("resize", handleResize);
      window.addEventListener(POPOVER_DISMISS_EVENT, handleDismiss);
      if (hideOnScroll) window.addEventListener("scroll", handleScroll, true);
      childRef.current?.setAttribute("data-popover-expand", "true");
    } else {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("click", handleDocumentClick);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener(POPOVER_DISMISS_EVENT, handleDismiss);
      if (hideOnScroll)
        window.removeEventListener("scroll", handleScroll, true);
      childRef.current?.removeAttribute("data-popover-expand");
    }
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("click", handleDocumentClick);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener(POPOVER_DISMISS_EVENT, handleDismiss);
      if (hideOnScroll)
        window.removeEventListener("scroll", handleScroll, true);
    };
  }, [isVisible, hideOnScroll]);

  // Content can change size while open (e.g. a menu that swaps to a panel):
  // place it again so it stays next to the trigger and inside the viewport.
  // Only on a real size change; moving it doesn't resize it, so no loop.
  useEffect(() => {
    const el = popoverRef.current;
    if (!isVisible || !el) return;
    let last = { w: el.offsetWidth, h: el.offsetHeight };
    const observer = new ResizeObserver(() => {
      if (el.offsetWidth === last.w && el.offsetHeight === last.h) return;
      last = { w: el.offsetWidth, h: el.offsetHeight };
      setPopoverPosition(calculatePosition());
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible]);

  const handlePopoverTrigger = (event: React.MouseEvent) => {
    if (trigger === "contextmenu") event.preventDefault();
    setClickPosition({ x: event.clientX, y: event.clientY });
    setIsVisible(!isVisible);
  };

  const closePopover = () => setIsVisible(false);
  const isBottomSheet = bottomsheet && isMobile;
const renderedContent =
  typeof content === "function"
    ? content(closePopover, isBottomSheet, scrollRef)
    : content;



const startXRef = useRef<number | null>(null);


useEffect(() => {
  if (!isBottomSheet || !isVisible) return;
  const el = popoverRef.current;
  const dim = dimRef.current;
  if (!el) return;

  const startYRef = { current: null as number | null };
  const startXRef = { current: null as number | null };
  const deltaRef = { current: 0 };
  const THRESHOLD = 100;
  // Each gesture either drags the sheet or scrolls the content, never both: picked on the
  // first move (a later one may be too late, once the browser has started scrolling), then
  // locked until the finger lifts
  const modeRef = { current: null as "drag" | "scroll" | null };
  const inScrollerRef = { current: false };

  // The content's own scroller when it attached scrollRef, else the frame
  const getScroller = () => scrollRef.current ?? el;

  const onTouchStart = (e: TouchEvent) => {
    // Touches on the dim, the handle or anything outside the scroller always drag
    inScrollerRef.current =
      e.currentTarget !== dim &&
      getScroller().contains(e.target as Node);

    startXRef.current = e.touches[0].clientX;
    startYRef.current = e.touches[0].clientY;
    deltaRef.current = 0;
    modeRef.current = null;
    el.style.transitionDuration = "0s";

    if (dim) dim.style.transitionDuration = "0s";
  };

  const onTouchMove = (e: TouchEvent) => {
    if (startYRef.current === null || modeRef.current === "scroll") return;

    const deltaY = e.touches[0].clientY - startYRef.current;
    const deltaX = Math.abs(e.touches[0].clientX - startXRef.current!);

    if (modeRef.current === null) {
      // Drag only on a downward start from the top (<= 0 covers iOS's bounce), and only
      // while the browser still lets us cancel the move, i.e. it hasn't started scrolling
      const canDrag =
        deltaY > deltaX &&
        e.cancelable &&
        (!inScrollerRef.current || getScroller().scrollTop <= 0);
      modeRef.current = canDrag ? "drag" : "scroll";
      if (!canDrag) return;
    }

    if (e.cancelable) e.preventDefault();

    // Reversing above the start point leaves the sheet in place, it doesn't scroll
    const offset = Math.max(0, deltaY);

    if (deltaRef.current < THRESHOLD && offset >= THRESHOLD) {
      navigator.vibrate?.(10);
    }

    deltaRef.current = offset;
    el.style.transform = `translateY(${offset}px)`;
    if (dim) dim.style.opacity = `${1 - offset / THRESHOLD}`;
  };

  const onTouchEnd = () => {
    if (deltaRef.current >= THRESHOLD) {
      setIsVisible(false);
    }
    el.style.transform = "";
    el.style.transitionDuration = "";
    startYRef.current = null;
    startXRef.current = null;
    deltaRef.current = 0;
    modeRef.current = null;
    if (dim) dim.style.opacity = "";
    if (dim) dim.style.transitionDuration = "";
  };

  const attachSwipe = (target: HTMLElement) => {
    target.addEventListener("touchstart", onTouchStart, { passive: true });
    target.addEventListener("touchmove", onTouchMove, { passive: false });
    target.addEventListener("touchend", onTouchEnd);
    target.addEventListener("touchcancel", onTouchEnd);
  };

  const detachSwipe = (target: HTMLElement) => {
    target.removeEventListener("touchstart", onTouchStart);
    target.removeEventListener("touchmove", onTouchMove);
    target.removeEventListener("touchend", onTouchEnd);
    target.removeEventListener("touchcancel", onTouchEnd);
  };

  attachSwipe(el);
  if (dim) attachSwipe(dim);

  return () => {
    detachSwipe(el);
    if (dim) detachSwipe(dim);
  };
}, [isBottomSheet, isVisible]);


// inside Popover
const location = useLocation();

useEffect(() => {
  setIsVisible(false);
  
}, [location.pathname]);

  return (
    <>
      {React.cloneElement(children as React.ReactElement, {
        ref: childRef,
        onClick: trigger === "click" ? handlePopoverTrigger : undefined,
        onContextMenu:
          trigger === "contextmenu" ? handlePopoverTrigger : undefined,
      })}

      {isVisible &&
        content &&
        ReactDOM.createPortal(
          <>
            {isBottomSheet && dim &&  (
              <group
               ref={dimRef}
                data-background="dim"
                data-index="9998"
                data-position="absolute"
                data-bottom="0"
                data-left="0"
                data-height="viewport"
                data-animation-name="tooltip"
                data-fill-mode="backwards"
                data-animation-duration="2.75"
                onClick={closePopover}
                  data-duration="1.25"
              />
            )}

            <group
            
              data-length={isBottomSheet ? "500" : "auto"}
              data-position="absolute"
              data-background={isBottomSheet ? "context-main-background" : "context"}
              data-elevation={isBottomSheet ? "2" : "1"}
              data-radius={isBottomSheet ? "30" : "10"}
              data-radius-bottom={isBottomSheet ? "0" : undefined}
              data-index={isBottomSheet ? "9998" : "9996"}
              data-space={isBottomSheet ? "20" : "15"}
              //= data-contain=""

              data-max-length={isBottomSheet ? undefined : "fit-20"}
              data-max-height={isBottomSheet ? "fit-35" : "fit-20"}
              data-animation-name={isBottomSheet ? "appear-bottom" : "tooltip"}
              data-fill-mode="backwards"
              data-animation-duration="2.25"
               data-duration={isBottomSheet ? "1.25" : undefined}
               data-direction="column"
              ref={popoverRef}
              className={`popover ${placement}`}
              style={popoverPosition}


             {...(isBottomSheet ? bottomsheetProps : rest)}
              onMouseDown={() => {
                reactInsideRef.current = true;
              }}
            >
              {isBottomSheet && (
                <group
                  data-space="15"
             //     onClick={closePopover}
                  data-position="absolute"
                  data-justify="center"
                  data-left="0"
                  data-bottom="100%"
                >
                  <group
                    data-height="5"
                    data-radius="20"
                    data-length="50"
                    data-background="text"
                    data-opacity="20"
                  />
                </group>
              )}
              {renderedContent}
              {/* {isBottomSheet && <group data-height="30" data-shrink="no" />} */}
            </group>
          </>,
          document.getElementById(containerId)!,
        )}
    </>
  );
};

export default Popover;
