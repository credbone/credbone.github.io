import React, { useState } from "react";

import { useModal } from "../components/Modal";
import ConfigToggle from "../components/inputs/ConfigToggle";
import ConfigSelect, { SelectOption } from "../components/inputs/ConfigSelect";
import TooltipPopover from "./TooltipPopover";
import StuckReporter from "../components/StuckReporter";
import ThemeToggle from "../components/themeToggle";
import RichThemePicker from "./richThemePicker";
import Ripple from "../components/Ripple";

import sampleImage from "../styles/images/samples/wide_res_63.webp";
import TemplatePageHeader from "./TemplatePageHeader";
import { X } from "lucide-react";
import { IconInfo } from "../components/icon/credIcons";

// The modal's dimClose: unset (auto), true or false
type BackdropClose = "auto" | "on" | "off";
const BACKDROP_CLOSE_OPTIONS: SelectOption[] = [
  { value: "auto", name: "Auto", hint: "No header or toolbar", separator: true },
  { value: "on", name: "On", hint: "Always" },
  { value: "off", name: "Off", hint: "Never" },
];

// Live options for the Configs modal; lives inside its content, so it keeps its own state
const ConfigModalOptions: React.FC<{ modalId: string }> = ({ modalId }) => {
  const { updateModal } = useModal();
  const [draggable, setDraggable] = useState(true);
  const [dim, setDim] = useState(true);
  const [fullscreenButton, setFullscreenButton] = useState(false);
  const [header, setHeader] = useState(true);
  const [toolbar, setToolbar] = useState(false);
  const [backdropClose, setBackdropClose] = useState<BackdropClose>("auto");

  // Mirrors the modal's rule: dimClose decides when set, otherwise only
  // without header and toolbar
  const closesOnBackdrop =
    backdropClose === "on" || (backdropClose === "auto" && !header && !toolbar);

  return (
    <group data-direction="column">
      <group
        data-space="30"
        data-space-top="0"
        data-type="grid"
        data-grid-template="300"
        data-gap="30"
        data-row-gap="15"
        data-align="start"
      >
        {/* Header and the options that need it */}
        <group data-direction="column" data-gap="15">
          <ConfigToggle
            label="Header"
            hint="Title bar"
            checked={header}
            onChange={(on) => {
              setHeader(on);
              // The fullscreen button lives in the header; drop it (and leave
              // fullscreen) while the header is hidden, restore it after
              updateModal(modalId, {
                hasHeader: on,
                fullscreenbutton: on && fullscreenButton,
              });
            }}
          />
          <ConfigToggle
            label="Draggable"
            hint="By header"
            disabled={!header}
            checked={draggable}
            onChange={(on) => {
              setDraggable(on);
              updateModal(modalId, { draggable: on });
            }}
          />
          <ConfigToggle
            label="Fullscreen"
            hint="Header button"
            disabled={!header}
            checked={fullscreenButton}
            onChange={(on) => {
              setFullscreenButton(on);
              updateModal(modalId, { fullscreenbutton: on });
            }}
          />
        </group>

        <group data-direction="column" data-gap="15">
          <ConfigToggle
            label="Toolbar"
            hint="Bottom bar"
            checked={toolbar}
            onChange={(on) => {
              setToolbar(on);
              updateModal(modalId, { hasToolbar: on });
            }}
          />
          <ConfigToggle
            label="Dim"
            hint="Backdrop"
            checked={dim}
            onChange={(on) => {
              setDim(on);
              updateModal(modalId, {
                dimAttributes: on ? {} : { "data-background": "none" },
              });
            }}
          />
          <ConfigSelect
            label="Backdrop close"
            options={BACKDROP_CLOSE_OPTIONS}
            value={backdropClose}
            onSelect={(v) => {
              const next = v as BackdropClose;
              setBackdropClose(next);
              updateModal(modalId, {
                dimClose: next === "auto" ? undefined : next === "on",
              });
            }}
          />
        </group>
      </group>

      {!header && !toolbar && (
        <group data-contain="" data-background="context">
          <group>
            <separator data-horizontal="" data-opacity="5"></separator>
          </group>

          <group data-space="10">
            <group
              data-space="20"
              data-animation-name="appear-top"
              data-fill-mode="backwards"
              data-animation-duration="2.25"
              data-background="yellow-light"
              data-color="yellow-darker"
              data-radius="25"
              data-gap="20"
           //   data-width="auto"
            //  data-direction="column"
            data-align="center"
            >
              <IconInfo size={20} />

{/* <separator data-vertical="adaptive" data-height="fit"></separator> */}

              <text data-wrap="wrap" data-line="1.3" >
                {closesOnBackdrop
                  ? "With no header or toolbar, click outside the modal or press Esc to close it."
                  : "With no header or toolbar, press Esc to close it."}
              </text>
            </group>
          </group>
        </group>
      )}
    </group>
  );
};

const Modal: React.FC = () => {
  const { openModal, closeModal } = useModal(); // Use the modal hook to control modal behavior

  const renderSampleContent = () => (
    <group
      data-space="30"
      data-max-length="320"
      data-max-height="fit"
      data-scroll=""
      data-gap="20"
    >
      <group data-space="10" data-direction="column" data-gap="20">
        <text
          data-ellipsis=""
          data-font-type="hero"
          data-text-size="large"
          data-wrap="preline"
          data-line="1"
        >
          Example of {"\n"} a Modal Component
        </text>

        <text data-line="1.5" data-wrap="wrap" data-opacity="70">
          It uses context to manage multiple modals and ensures only the topmost
          modal can be interacted with when multiple are open.
        </text>
      </group>
    </group>
  );

  const modalConfig = {
    "data-radius": "none",
    "data-margin": "0",
    "data-background": "main-background-top",
    "data-elevation": "none",
    "data-width": "fit",
    "data-scroll": "",
    "data-min-height": "fit",
    "data-contain": "scroll",
  };

  const animationConfig = {
    "data-animation-name": "zoom-in-9",
    "data-animation-duration": "2.75",
    "data-fill-mode": "backwards",
  };

  // Opened by the hero button: a basic modal with live options
  const openConfigModal = () =>
    openModal({
      id: "modal-config",
      title: "Configs",
      customAttributes: {
        "data-background": "main-background",
        ...animationConfig,
      },
      content: (
        <group data-max-height="fit"     data-height="fit" data-align="start" data-contain="">
          <group
          
            data-max-height="fit"
            
            data-scroll=""
          >
<group data-max-length="400">
              <group data-space="50"  data-direction="column" data-gap="10">
              <text
                data-ellipsis=""
                data-font-type="hero"
                data-text-size="large"
                data-wrap="preline"
                data-line="1"
              >
                Configure
              </text>
              <text data-line="1.3" data-wrap="wrap" data-opacity="70" data-length="360">
                Each option below updates the open modal in place, so you can
                see the change right away.
              </text>
            </group>

            <ConfigModalOptions modalId="modal-config" />
</group>
          </group>
        </group>
      ),
    });

  const modalData = [
    {
      title: "Modal with no Header",
      content: renderSampleContent(),
      toolbar: true,
      header: false,
    },
    {
      title: "Info Modal",
      content: renderSampleContent(),
      toolbar: true,
      header: true,
    },
  ];

  const demoModals = (
    <group
      data-space="10"
      data-gap="10"
      data-weight="600"
      data-background="context"
    >
      {modalData.map(({ title, content, header, toolbar }, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <group data-space-horizontal="10">
              <separator data-horizontal="" data-opacity="5"></separator>
            </group>
          )}
          <Ripple>
            <group
              data-interactive=""
              data-space="20"
              data-radius="20"
              data-cursor="pointer"
              data-contain=""
              onClick={() =>
                openModal({
                  id: `modal-map-${index}`,
                  title: title,
                  customAttributes: animationConfig,
                  content: (
                    <group data-max-height="fit" data-contain="">
                      {content}
                    </group>
                  ),
                  hasHeader: header,
                  hasToolbar: toolbar,
                })
              }
            >
              <text data-ellipsis="">Open {title}</text>
            </group>
          </Ripple>
        </React.Fragment>
      ))}
    </group>
  );

  return (
    <group data-space="30" data-gap="30" data-align="start">
      <TemplatePageHeader
        title="Modal"
        description="Modals are pop-up windows that capture attention, appearing after a
            user action. They display important content or options, requiring
            interaction before closing, ensuring focus on key tasks."
        version="1.1.0"
        type="Component"
        descriptionProps={{ "data-length": "600" }}
      />

      <group
        data-height="auto"
        data-max-height="fit"
      
        data-radius="45"
        data-contain=""
        data-width="auto"
      >
        <group
          data-direction="column"
          data-justify="end"
        >
          <picture
            data-contain=""
            data-brightness="adaptive"
            data-position="absolute"
            data-background="grey-light"
            data-object-position="bottom"
          >
            <img src={sampleImage} alt="" />
          </picture>

          <group data-space="10" data-direction="column" data-align="start">
            <group
              data-length="autofit-600"
              data-background="context"
              data-direction="column"
              data-space="15"
              data-gap="15"
              data-radius="35"
              data-backdrop="20-adaptive"
              data-align="start"
            >
              <group
                data-space="15"
                data-width="auto"
                data-gap="20"
                data-direction="column"
                data-align="start"
              >
                <text data-wrap="wrap" data-line="1.5" data-length="500">
                  Header, toolbar, dragging, backdrop and fullscreen are all
                  configurable. Open the configs to toggle them live on an open
                  modal.
                </text>
              </group>

              <group
                data-width="auto"
                data-interactive=""
                data-over-color="neutral"
                data-space="15"
                data-space-horizontal="40"
                data-radius="30"
                data-cursor="pointer"
                data-background="text"
                data-color="main-background"
                onClick={openConfigModal}
              >
                <text data-ellipsis="" data-weight="600">Open Configs</text>
              </group>
            </group>
          </group>
        </group>
      </group>

      <group
        data-gap="15"
        data-align="start"
        data-type="column"
        data-column-gap="15"
      >
        <group
          data-height="auto"
          data-max-height="fit"
          data-radius="30"
          data-border=""
          data-contain=""
        >
          {demoModals}
        </group>

        <group
          data-size="medium"
          data-height="auto"
          data-max-height="fit"
          data-radius="30"
          data-border=""
          data-contain=""
        >
          <group
            data-space="10"
            data-gap="10"
            data-weight="600"
            data-background="context"
          >
            <Ripple>
              <group
                data-interactive=""
                data-space="20"
                data-radius="20"
                data-cursor="pointer"
                data-contain=""
                onClick={() =>
                  openModal({
                    id: "modal-1",
                    title: "Customized Demo",

                    content: (
                      <group data-min-height="fit">
                        <group
                          data-position="absolute"
                          data-height="fit"
                          onClick={() => closeModal("modal-1")}
                        ></group>

                        <group
                          data-position="center"
                          data-max-length="500"
                          data-space="30"
                        >
                          <group data-gap="20">
                            <text
                              data-weight="700"
                              data-text-size="x-large"
                              data-wrap="wrap"
                              data-ellipsis=""
                              data-animation-name="appear-bottom"
                              data-fill-mode="backwards"
                              data-animation-duration="2.25"
                              data-font-type="hero"
                            >
                              Custom Modal Window
                            </text>

                            <text
                              data-animation-name="appear-bottom"
                              data-fill-mode="backwards"
                              data-animation-duration="2"
                              data-weight="600"
                              data-wrap="wrap"
                              data-line="1.5"
                              data-max-length="400"
                            >
                              This demo showcases a highly customizable modal
                              window, configured through dynamic props and
                              attributes. It includes a custom close button,
                              highlighting the modal's flexibility and
                              adaptability for various use cases.
                            </text>
                          </group>
                          <StuckReporter>
                            {(isSticky) => (
                              <group
                                data-duration=".125"
                                data-space-horizontal={isSticky ? "30" : ""}
                                data-space-vertical="30"
                                data-sticky="top"
                              >
                                <Ripple>
                                  <group
                                    data-animation-name="appear-bottom"
                                    data-fill-mode="backwards"
                                    data-animation-duration="1.75"
                                    data-align="center"
                                    data-justify="center"
                                    data-ink-color="main-deep"
                                    data-background="main"
                                    data-color="main-text"
                                    data-interactive=""
                                    data-width="auto"
                                    data-cursor="pointer"
                                    data-space="15"
                                    data-space-horizontal="20"
                                    data-radius="30"
                                    data-contain=""
                                    onClick={() => closeModal("modal-1")}
                                    data-gap="10"
                                  >
                                    <group data-width="auto" data-interact="">
                                      <X size={20} />
                                    </group>
                                    <text
                                      data-weight="600"
                                    >
                                      Close
                                    </text>
                                  </group>
                                </Ripple>
                              </group>
                            )}
                          </StuckReporter>

                          <group
                            data-contain=""
                            data-radius="25"
                            data-elevation="2"
                            data-animation-name="appear-bottom"
                            data-fill-mode="backwards"
                            data-animation-duration="1.5"
                          >
                            {demoModals}
                          </group>
                          <group data-height="120"></group>
                        </group>
                      </group>
                    ),
                    hasHeader: false,
                    hasToolbar: false,
                    customAttributes: modalConfig,
                    spacing: 0,
                  })
                }
              >
                <text data-ellipsis="">Open Customized Demo</text>
              </group>
            </Ripple>

            <group data-space-horizontal="10">
              <separator data-horizontal="" data-opacity="5"></separator>
            </group>

            <Ripple>
              <group
                data-interactive=""
                data-space="20"
                data-radius="20"
                data-cursor="pointer"
                data-contain=""
                onClick={() =>
                  openModal({
                    id: "modal-2",
                    title: "Customized Popup",
                    content: (
                      <group data-min-height="fit">
                        <group
                          data-position="absolute"
                          data-height="fit"
                          onClick={() => closeModal("modal-2")}
                        ></group>
                        <group data-max-length="500" data-position="center">
                          <group data-height="120"></group>
                          <group data-space-horizontal="30">
                            <group data-gap="20">
                              <text
                                data-weight="700"
                                data-text-size="x-large"
                                data-wrap="wrap"
                                data-ellipsis=""
                                data-font-type="hero"
                              >
                                Custom Modal Window
                              </text>

                              <text
                                data-weight="600"
                                data-wrap="wrap"
                                data-line="1.5"
                                data-max-length="400"
                              >
                                This demo showcases a highly customizable
                                modal window, configured through dynamic props
                                and attributes. It includes a custom close
                                button, highlighting the modal's flexibility
                                and adaptability for various use cases.
                              </text>
                            </group>
                          </group>

                          <StuckReporter>
                            {(isSticky) => (
                              <group
                                data-duration=".125"
                                data-space-horizontal={isSticky ? "50" : "30"}
                                data-space-top="20"
                                data-sticky="top"
                              >
                                <Ripple>
                                  <group
                                    data-ink-color="main-deep"
                                    data-background="main"
                                    data-color="main-text"
                                    data-interactive=""
                                    data-width="auto"
                                    data-cursor="pointer"
                                    data-space="15"
                                    data-space-horizontal={
                                      isSticky ? "" : "20"
                                    }
                                    data-radius="30"
                                    data-contain=""
                                    onClick={() => closeModal("modal-2")}
                                    data-gap={isSticky ? "0" : "10"}
                                    data-align="center"
                                  >
                                    <group data-width="auto" data-interact="">
                                      <X size={20} />
                                    </group>
                                    <text
                                      data-weight="600"
                                      data-duration=".225"
                                      data-opacity={isSticky ? "0" : ""}
                                      data-transition-prop="font-size"
                                      data-text-size={isSticky ? "0" : ""}
                                    >
                                      Custom Close Button
                                    </text>
                                  </group>
                                </Ripple>
                              </group>
                            )}
                          </StuckReporter>
                          <TooltipPopover />
                        </group>
                      </group>
                    ),
                    hasHeader: false,
                    hasToolbar: false,
                    customAttributes: modalConfig,
                    spacing: 0,
                  })
                }
              >
                <text data-ellipsis="">Open Customized Popup</text>
              </group>
            </Ripple>

            <group data-space-horizontal="10">
              <separator data-horizontal="" data-opacity="5"></separator>
            </group>

            <Ripple>
              <group
                data-interactive=""
                data-space="20"
                data-radius="20"
                data-cursor="pointer"
                data-contain=""
                onClick={() =>
                  openModal({
                    id: "modal-3",
                    title: "Appearance Settings",
                    content: (
                      <group data-min-height="fit">
                        <group
                          data-position="absolute"
                          data-height="fit"
                          onClick={() => closeModal("modal-3")}
                        ></group>
                        <group
                          data-width="auto"
                          data-position="center"
                          data-direction="column"
                          data-align="center"
                          data-gap="30"
                          data-space="30"
                          data-animation-name="appear-bottom"
                          data-animation-duration="2.75"
                          data-fill-mode="backwards"
                        >
                          <group
                            data-gap="20"
                            data-direction="column"
                            data-align="center"
                            data-width="auto"
                          >
                            <text
                              data-font-type="hero"
                              data-text-size="large"
                              data-wrap="wrap"
                              data-ellipsis=""
                              data-text-align="center"
                            >
                              Custom Appearance Settings
                            </text>

                            <text
                              data-text-align="center"
                           //   data-weight="600"
                              data-wrap="wrap"
                              data-max-length="400"
                              data-line="1.3"
                            >
                              This demo showcases a highly customizable modal
                              window, configured through dynamic props and
                              attributes.
                            </text>
                          </group>

                          <separator data-horizontal=""></separator>

                          <group
                            data-border=""
                            data-space="5"
                            data-radius="20"
                            data-backdrop="10"
                            data-max-length="300"
                            data-animation-name="appear-bottom"
                            data-animation-duration="3.75"
                            data-fill-mode="backwards"
                            data-option-radius="15"
                          >
                            <ThemeToggle />
                          </group>
                        </group>
                      </group>
                    ),
                    hasHeader: false,
                    hasToolbar: false,
                    customAttributes: modalConfig,
                    spacing: 0,
                  })
                }
              >
                <text data-ellipsis="">Open Custom Appearance Settings</text>
              </group>
            </Ripple>

            <group data-space-horizontal="10">
              <separator data-horizontal="" data-opacity="5"></separator>
            </group>

            <Ripple>
              <group
                data-interactive=""
                data-space="20"
                data-radius="20"
                data-cursor="pointer"
                data-contain=""
                onClick={() =>
                  openModal({
                    id: "modal-4",
                    title: "Theme Settings",
                    content: (
                      <group data-min-height="fit">
                        <group
                          data-position="absolute"
                          data-height="fit"
                          onClick={() => closeModal("modal-4")}
                        ></group>

                        <group
                          data-width="auto"
                          data-position="center"
                          data-direction="column"
                          data-align="center"
                          data-gap="30"
                          data-space="30"
                        >
                          <group
                            data-gap="20"
                            data-direction="column"
                            data-align="center"
                            data-width="auto"
                            data-animation-name="appear-bottom"
                            data-animation-duration="2.75"
                            data-fill-mode="backwards"
                          >
                            <text
                              data-font-type="hero"
                              data-text-size="large"
                              data-wrap="wrap"
                              data-ellipsis=""
                              data-text-align="center"
                            >
                              Custom Appearance Settings
                            </text>

                            <text
                              data-text-align="center"
                            //  data-weight="600"
                              data-wrap="wrap"
                              data-max-length="400"
                              data-line="1.3"
                            >
                              This demo showcases a highly customizable modal
                              window, configured through dynamic props and
                              attributes.
                            </text>
                          </group>

                          <separator data-horizontal=""></separator>
                          <group
                            data-width="auto"
                            data-animation-name="appear-bottom"
                            data-animation-duration="3.75"
                            data-fill-mode="backwards"
                          >
                            <RichThemePicker pickerType="primary" />
                          </group>
                        </group>
                      </group>
                    ),
                    hasHeader: false,
                    hasToolbar: false,
                    customAttributes: modalConfig,
                    spacing: 0,
                  })
                }
              >
                <text data-ellipsis="">Open Custom Theme Settings</text>
              </group>
            </Ripple>
          </group>
        </group>
      </group>
    </group>
  );
};
export default Modal;
