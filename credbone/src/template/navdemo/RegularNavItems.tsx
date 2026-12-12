import React, { useCallback, useEffect, useRef, useState } from "react";

import Ripple from "../../components/Ripple";

import Scroll from "../../components/scroll";

import {
  Bird,
  Feather,
  PencilRuler,
  PenTool,
  Salad,
  Trees,
  WandSparkles,
  Wheat,
} from "lucide-react";

// Demo Data

const tabsData = [
  { kay: "1", title: "Home", index: 1 },
  { kay: "2", title: "Orders", index: 2 },
  { kay: "3", title: "Account", index: 3 },
];

// Demo Data

const navData = [
  { key: 1, badge: true, icon: <PencilRuler size={20} />, title: "Design" },
  { key: 2, badge: "", icon: <Trees size={20} />, title: "Nature Park" },
  { key: 3, badge: "", icon: <Feather size={20} />, title: "Writing" },
  { key: 4, badge: "", icon: <Salad size={20} />, title: "Fresh Salads" },
  { key: 6, badge: "", icon: <WandSparkles size={20} />, title: "Magic Tools" },
  { key: 12, badge: "", icon: <PenTool size={20} />, title: "Vector Tools" },
  { key: 14, badge: "", icon: <Bird size={20} />, title: "Bird Watch" },
  { key: 16, badge: "", icon: <Wheat size={20} />, title: "Grain Farm" },
];

const RegularNavItems: React.FC = () => {
  const scrollInnerRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const [selectedItemKey, setSelectedItemKey] = useState<number | null>(1);
  const [selectedItem2Key, setSelectedItem2Key] = useState<number | null>(3);
  const [selectedItem3Key, setSelectedItem3Key] = useState<number | null>(2);
  const [activeTab, setActiveTab] = useState(tabsData[0].index);
  const activeTabData =
    tabsData.find((tab) => tab.index === activeTab) ?? tabsData[0];

  const [indicatorStyle, setIndicatorStyle] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
  });
  const [scrollIndicatorStyle, setScrollIndicatorStyle] = useState({
    left: 0,
    width: 0,
  });

  // Grid indicator: tracks full tile position relative to the grid container
  const updateGridIndicator = useCallback(() => {
    if (!gridRef.current) return;

    const container = gridRef.current;
    const selected = container.querySelector<HTMLElement>(
      '[data-grid-selected="true"]',
    );
    if (!selected) return;

    const containerRect = container.getBoundingClientRect();
    const selectedRect = selected.getBoundingClientRect();

    setIndicatorStyle({
      left: selectedRect.left - containerRect.left,
      top: selectedRect.top - containerRect.top,
      width: selectedRect.width,
      height: selectedRect.height,
    });
  }, []);

  // Scroll indicator: tracks selected item in horizontal scroll nav
  const updateScrollIndicator = useCallback(() => {
    if (!scrollInnerRef.current) return;

    const container = scrollInnerRef.current;
    const selected = container.querySelector<HTMLElement>(
      '[data-selected="true"]',
    );
    if (!selected) return;

    const containerRect = container.getBoundingClientRect();
    const selectedRect = selected.getBoundingClientRect();

    const left = selectedRect.left - containerRect.left + container.scrollLeft;

    setScrollIndicatorStyle({ left, width: selectedRect.width });
  }, []);

  // Fire grid indicator on selection change
  useEffect(() => {
    updateGridIndicator();
  }, [selectedItemKey, updateGridIndicator]);

  // Fire scroll indicator on selection change
  useEffect(() => {
    updateScrollIndicator();
  }, [selectedItem3Key, updateScrollIndicator]);

  // Center the selected item in the scroll strip
  const isFirstScrollRender = useRef(true);
  useEffect(() => {
    const container = scrollInnerRef.current;
    const selected = container?.querySelector<HTMLElement>(
      '[data-selected="true"]',
    );
    if (!container || !selected) return;

    const containerRect = container.getBoundingClientRect();
    const selectedRect = selected.getBoundingClientRect();
    const offset =
      selectedRect.left -
      containerRect.left -
      (containerRect.width - selectedRect.width) / 2;

    container.scrollBy({
      left: offset,
      behavior: isFirstScrollRender.current ? "auto" : "smooth",
    });
    isFirstScrollRender.current = false;
  }, [selectedItem3Key]);

  // Fire on resize
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      updateGridIndicator();
      updateScrollIndicator();
    });
    if (gridRef.current) ro.observe(gridRef.current);
    if (scrollInnerRef.current) ro.observe(scrollInnerRef.current);
    return () => ro.disconnect();
  }, [updateGridIndicator, updateScrollIndicator]);

  const handleItemClick = (key: number) => {
    setSelectedItemKey(key);
  };
  const handleItem2Click = (key: number) => {
    setSelectedItem2Key(key);
  };
  const handleItem3Click = (key: number) => {
    setSelectedItem3Key(key);
  };

  return (
    <>
      <group
        data-gap="30"
        data-direction="column"
        data-shrink="0"
        data-wrap="no"
        data-fit="1"
        data-align="start"
      >
        <group data-direction="column" data-gap="10" data-space="30">
          <text data-font-type="hero" data-text-size="large" data-ellipsis="" data-line="1">
            Tile Navigation
          </text>

          <text
            data-wrap="wrap"
            data-line="1.3"
            data-opacity="60"
            data-max-length="300"
          >
            Grid-based navigation with icons and labels for quick scanning and
            section access.
          </text>
        </group>

        <group
          data-elevation="2"
          data-radius="25"
          data-border=""
          data-background="context"
          data-length="400"
          data-autofit="1-600"
          data-contain=""
        >
          {/* Grid container — position:relative so the indicator can overlay tiles */}
          <group
            ref={gridRef}
            data-type="grid"
            data-grid-template="120"
            data-gap="1"
            data-contain=""
            data-position="relative"
          >


            {navData.slice(0, 5).map((item) => (
              <group
                data-border=""
                data-space="10"
                key={item.key}
                data-grid-selected={
                  item.key === selectedItemKey ? "true" : undefined
                }
                //      data-color={item.key === selectedItemKey ? "main-text" : undefined}
                //   data-ink-color={item.key === selectedItemKey ? "main-dark" : undefined}
                onClick={() => handleItemClick(item.key)}
              >
                  <group
                    data-contain=""
                    data-radius="15"
                    data-interactive=""
                    data-over-color="neutral"
                    data-cursor="pointer"
                  >
                    <group
                      data-direction="column"
                      data-align="center"
                      data-space="15"
                      data-gap="5"
                    >
                      {item.badge ? (
                        <group
                          data-background="red"
                          data-space="3"
                          data-position="absolute"
                          data-width="auto"
                          data-radius="5"
                          data-right="10"
                          data-top="10"
                        ></group>
                      ) : null}

                      <icon>{item.icon}</icon>
                      <text
                        data-ellipsis=""
                        data-opacity={
                          item.key === selectedItemKey ? "100" : "60"
                        }
                      >
                        {item.title}
                      </text>
                    </group>
                  </group>
              </group>
            ))}
                        <group
                        data-pointer-event="none"
              data-name="grid-indicator"
              data-position="absolute"
              data-space="10"
              data-pointer-events="none"
              style={{
                width: indicatorStyle.width,
                height: indicatorStyle.height,

                transform: `translate(${indicatorStyle.left}px, ${indicatorStyle.top}px)`,
              }}
            >
              <group
                data-radius="15"
                data-background="main-alpha-15"
                data-height="fit"
              ></group>
            </group>
          </group>
        </group>

        <separator data-horizontal="dotted" data-opacity="20"></separator>

        <group data-direction="column" data-gap="10" data-space="30">
          <text data-font-type="hero" data-text-size="large" data-ellipsis="" data-line="1">
            Pill Navigation
          </text>

          <text
            data-wrap="wrap"
            data-line="1.3"
            data-opacity="60"
            data-max-length="300"
          >
            Compact rounded items for filters, categories, or quick context
            switching.
          </text>
        </group>

        <group>
          <group>
            <group data-gap="5">
              {navData.map((item2) => (
                <Ripple key={item2.key}>
                  <group
                    key={item2.key}
                    onClick={() => handleItem2Click(item2.key)}
                    data-background={
                      item2.key === selectedItem2Key ? "main" : ""
                    }
                    data-color={
                      item2.key === selectedItem2Key ? "main-text" : ""
                    }
                    data-ink-color={
                      item2.key === selectedItem2Key ? "main-deep" : ""
                    }
                    data-contain=""
                    data-interactive=""
                    data-border="outline"
                    data-radius="30"
                    data-width="auto"
                    data-wrap="no"
                    data-cursor="pointer"
                    data-align="center"
                    data-space="5"
                    data-space-horizontal="15"
                    data-gap="10"
                  >
                    <icon
                      data-fill={item2.key === selectedItem2Key ? "fill" : ""}
                    >
                      {item2.icon}
                    </icon>
                    <text data-weight="600">{item2.title}</text>

                    {item2.badge ? (
                      <>
                        <group
                          data-margin-right="-10"
                          data-ratio="1:1"
                          data-length="30"
                          data-space="2"
                          data-height="fit"
                        >
                          <group
                            data-justify="center"
                            data-align="center"
                            data-height="fit"
                            data-background={
                              item2.key === selectedItem2Key
                                ? "main-text"
                                : "red"
                            }
                            data-color={
                              item2.key === selectedItem2Key
                                ? "main-color"
                                : "white"
                            }
                            data-radius="20"
                          >
                            <text data-weight="700">2</text>
                          </group>
                        </group>
                      </>
                    ) : null}
                  </group>
                </Ripple>
              ))}
            </group>
          </group>
        </group>

        <separator data-horizontal="dotted" data-opacity="20"></separator>

        <group
          data-gap="20"
          data-wrap="no"
          data-direction="column"
          data-align="start"
        >
          <group
            data-direction="column"
            data-width="auto"
            data-gap="10"
            data-space="30"
          >
            <text data-font-type="hero" data-text-size="large" data-wrap="wrap" data-line="1">
              Horizontal Section Navigation
            </text>
            <text
              data-wrap="wrap"
              data-max-length="260"
              data-line="1.3"
              data-opacity="60"
            >
              Left-aligned sections inside a scroll container with wheel
              interaction.
            </text>
          </group>
          <group
            data-border=""
            data-width="auto"
            data-radius="20"
            data-contain=""
            data-elevation="2"
            data-wrap="no"
            data-weight="600"
          >
            <Scroll wheelEnabled={true} arrowInset="15">
              <group data-wrap="no" data-space="10" ref={scrollInnerRef}>
                {navData.map((item3) => (
                  <group
                    key={item3.key}
                    onClick={() => handleItem3Click(item3.key)}
                    data-height="40"
                    data-contain=""
                    data-shrink="no"
                    data-name="autoseparation"
                    data-wrap="no"
                    data-align="center"
                    data-width="auto"
                    data-selected={
                      item3.key === selectedItem3Key ? "true" : undefined
                    }
                  >
                    <separator
                      data-vertical=""
                      data-height="20"
                      data-position="absolute"
                      data-left="0"
                    ></separator>
                    <Ripple>
                      <group
                        data-background={
                          item3.key === selectedItem3Key ? "main-alpha-15" : ""
                        }
                        data-height="fit"
                        data-width="auto"
                        data-interactive=""
                        data-cursor="pointer"
                        data-align="center"
                        data-space-horizontal="15"
                        data-gap="10"
                        data-wrap="no"
                        data-radius="10"
                        data-contain=""
                      >
                        <text>{item3.title}</text>
                        {item3.badge ? (
                          <group
                            data-ratio="1:1"
                            data-justify="center"
                            data-align="center"
                            data-length="25"
                            data-background="red"
                            data-color="white"
                            data-radius="20"
                            data-margin-right="-5"
                          >
                            <text data-weight="700">3</text>
                          </group>
                        ) : null}
                      </group>
                    </Ripple>
                  </group>
                ))}

                <group
                  style={{
                    width: scrollIndicatorStyle.width,
                    transform: `translateX(${scrollIndicatorStyle.left}px)`,
                    //    transition: "transform 300ms cubic-bezier(0.4, 0, 0.2, 1), width 300ms cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                  data-name="horizontal-indicator"
                  data-position="absolute"
                  data-height="2"
                 
                  data-bottom="0"
                  data-space-horizontal="15"
                >
                  <group
                   data-height="2"
                    data-background="main"
                  ></group>
                </group>
              </group>
            </Scroll>
          </group>
        </group>
        <separator data-horizontal="dotted" data-opacity="20"></separator>

        <group
          data-direction="column"
          data-width="auto"
          data-gap="10"
          data-space="30"
        >
          <text data-font-type="hero" data-text-size="large" data-wrap="wrap" data-line="1">
            Tabbed Navigation
          </text>
          <text
            data-wrap="wrap"
            data-max-length="260"
            data-line="1.3"
            data-opacity="60"
          >
            Tabs for switching between related views within the same context.
          </text>
        </group>

        <group data-direction="column">
          <group
            data-space="40"
            data-background="context"
            data-border=""
            data-radius-top="30"
            data-contain=""
          >
            <group
              key={activeTabData.index}
              data-wrap="no"
              data-gap="40"
              data-align="center"

            >
              <group data-width="auto" 
              
                            data-animation-name="appear-bottom"
              data-fill-mode="backwards"
              data-animation-duration="2"
              
              >
                <text data-text-size="36" data-weight="300">
                  {activeTabData.index}
                </text>
              </group>
              <separator data-vertical=""
              
                            data-animation-name="appear-bottom"
              data-fill-mode="backwards"
              data-animation-duration="2"

              ></separator>
              <group data-direction="column" data-width="auto" data-contain=""
              
                            data-animation-name="appear-bottom"
              data-fill-mode="backwards"
              data-animation-duration="3"
              
              >
                <text
                  data-font-type="hero"
                  data-text-size="medium"
                  data-ellipsis=""
                >
                  {activeTabData.title}
                </text>
                
                <text data-ellipsis="" data-light="">
                  Bottom Aligned Navigation
                </text>
              </group>
            </group>
          </group>

          <group data-background="main" data-height="2"></group>

          <group
            role="tablist"
            data-space-horizontal="20"
            data-wrap="no"
            data-scroll=""
            data-scrollbar="none"
          >
            {tabsData.map((tab, i) => {
              const isActive = tab.index === activeTab;
              return (
                <Ripple key={tab.index}>
                  <group
                    role="tab"
                    aria-selected={isActive}
                    data-interactive=""
                    data-cursor="pointer"
                    data-width="auto"
                    data-shrink="0"
                    data-contain=""
                    data-space-vertical="15"
                    data-space-horizontal="30"
                    data-clip="tab-bottom"
                    data-margin-left={i > 0 ? "-tab" : undefined}
                    data-background={isActive ? "main" : undefined}
                    data-color={isActive ? "main-text" : undefined}
                    data-index={isActive ? "2" : undefined}
                    data-ink-color={isActive ? "transparent" : ""}
                    onClick={() => setActiveTab(tab.index)}
                  >
                    <text data-weight="600" data-ellipsis="">
                      {tab.title}
                    </text>
                  </group>
                </Ripple>
              );
            })}
          </group>
        </group>
      </group>
    </>
  );
};
export default RegularNavItems;
