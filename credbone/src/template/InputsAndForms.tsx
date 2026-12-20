import React from "react";

import Input, { Password } from "../components/inputs/input";
import { IconHome, IconMore, IconSearch } from "../components/icon/credIcons";
import Ripple from "../components/Ripple";
import Tooltip from "../components/tooltip";

import TemplatePageHeader from "./TemplatePageHeader";
import { Key } from "lucide-react";

const InputsAndForms: React.FC = () => {
  return (
    <group data-space="30" data-gap="30" data-align="start">
      <TemplatePageHeader
        title="Input & Forms"
        description="Explore input fields and form-related UI elements in this demo,
          featuring validation, error handling, and responsive design."
        version="1.8.0"
        type="Component"
        descriptionProps={{ "data-length": "500" }}
      />

      <group data-gap="30">
        <group
          data-space="adaptive-30-50"
          data-background="adaptive-gray"
          data-radius="40"
          data-width="auto"
          data-fit="1"
          data-min-length="300"
          data-gap="30"
          data-wrap="no"
          data-direction="column"
        >
          <text data-wrap="wrap" data-max-length="300" data-line="1.5">
            The demo is configured to display a label with a prefix icon, a
            sample action, and supportive text.
          </text>

          <separator data-horizontal=""></separator>

          <group data-direction="column" data-gap="10">
            <Input
              name="demo"
             // borderLess={true}
              icon={<IconSearch size={20} />}
              size="large"
              type="text"
              label="Field Label"
              placeholder="Placeholder"
              dataLength="fit"
              suffix={
                <>
                  <group
                    data-radius-bottom-right="input"
                    data-radius-top-right="input"
                    data-shrink="no"
                    data-contain=""
                    data-height="fit"
                    data-width="auto"
                  >
                    <separator data-vertical="" data-height="fit"></separator>
                    <Ripple>
                      <group
                        data-width="auto"
                        data-space="10"
                        data-space-horizontal="15"
                        data-align="center"
                        data-height="fit"
                        data-cursor="pointer"
                        data-interactive=""
                        data-over-color="neutral"
                        data-ink-color="neutral-light"
                      >
                        <text data-line="1">Action</text>
                      </group>
                    </Ripple>
                  </group>
                </>
              }
            ></Input>
            <text data-opacity="50">Optional assistive text</text>
          </group>
        </group>

        <group
          data-min-length="300"
          data-fit="1"
          data-space="adaptive-30-50"
          data-background="adaptive-gray"
          data-radius="40"
          data-gap="30"
          data-width="auto"
          data-align="end"
        >
          <group data-direction="column" data-gap="10">
            <Input
              name="demo"
              icon={<IconHome size={20} />}
              size="large"
              type="text"
              label="Field Label"
              placeholder="Placeholder"
              dataLength="fit"
              suffix={
                <>
                  <group
                    data-radius-bottom-right="input"
                    data-radius-top-right="input"
                    data-shrink="no"
                    data-contain=""
                    data-height="fit"
                    data-width="auto"
                  >
                    <group
                      data-width="auto"
                      data-space="10"
                      data-align="center"
                    >
                      <text data-line="1" data-opacity="30" data-ellipsis="">
                        Suffix
                      </text>
                    </group>
                    <separator data-vertical="" data-height="fit"></separator>

                    <Tooltip content="Action">
                      <group data-length="input" data-height="fit">
                        <Ripple>
                          <group
                            //data-width="auto"
                          //  data-length="10"
                            data-align="center"
                            data-height="fit"
                            data-cursor="pointer"
                            data-direction="column"
                            data-justify="center"
                            data-interactive=""
                            //  data-ink-color="main-deep"
                            // data-background="main"
                            // data-color="main-text"
                                                    data-over-color="neutral"
                        data-ink-color="neutral-light"
                          >
                            <group data-interact="" data-width="auto">
                              <IconMore size={20} />
                            </group>
                          </group>
                        </Ripple>
                      </group>
                    </Tooltip>
                  </group>
                </>
              }
            ></Input>
            <text data-opacity="50">Optional assistive text</text>
          </group>
        </group>
      </group>

      <separator data-horizontal="dotted" data-opacity="20"></separator>

      <group data-direction="column" data-gap="10" data-space="30">
        <text data-font-type="hero" data-text-size="large" data-ellipsis="" data-line="1">
          Demo Forms
        </text>
        <text
          data-wrap="wrap"
          data-line="1.3"
          data-opacity="60"
          data-max-length="300"
        >
          Two everyday forms built from the same inputs, labels and buttons.
        </text>
      </group>

      <group data-column-gap="15" data-type="grid" data-grid-template="300" data-gap="30" data-align="start">
        <group
          data-radius="40"
          data-contain=""
          data-background="context"
          data-elevation="2"
          data-shrink="no"
          data-border=""
          data-index="2"
        >
          <group
            //   data-radius="15"
            // data-space="30"
            data-direction="column"
            data-align="start"
            data-gap="10"
            //  data-color="main-text"
            data-background="main-background"
            data-space="40"
          >
            {/* <icon data-icon-size="x-large" data-icon-weight="700" data-cast-shadow="1">key</icon> */}
            <text data-font-type="hero" data-text-size="large">
              Password <br></br> Change
            </text>
            <text data-wrap="wrap" data-line="1.5" data-opacity="60">
              At least 8 characters, with an uppercase letter, a lowercase
              letter and a special character.
            </text>
          </group>

          <separator data-horizontal="" data-opacity="5"></separator>

          <form data-type="group" data-space="30" data-gap="30">
            <group data-hidden="">
              <Input
                type="text"
                size="large"
                // icon="key"
                placeholder="Usename"
                hidden={true}
                dataLength="autofit"
                name="username"
                autoComplete="additional-name"
              />
            </group>

            <group data-direction="column" data-gap="30">
              <Password
                size="large"
                icon={<Key size={20} strokeWidth={1.5} />}
                placeholder="Current Password"
                dataLength="autofit"
                name="password_1"
                //  autocomplete="current-password"
                autoComplete="off"
                id="demopass"
              />

              <separator data-horizontal=""></separator>

              <group data-gap="15" data-direction="column">
                <Input
                  type="password"
                  size="large"
                 
                  placeholder="Create Password"
                  dataLength="autofit"
                  name="password_1"
                  autoComplete="new-password"
                />
                <Input
                  type="password"
                  size="large"
                  //    icon="key"
                  placeholder="Repeat Password"
                  dataLength="autofit"
                  name="password_1"
                  autoComplete="new-password"
                />
              </group>
            </group>

            <separator data-horizontal=""></separator>

            <group data-gap="10" data-wrap="no">
              <Ripple>
                <group
                  data-contain=""
                 // data-fit="1"
                  data-space-horizontal="20"
                  data-radius="15"
                  data-align="center"
                  data-justify="center"
                  data-background="adaptive-gray"
                  data-height="45"
                  data-interactive=""
                  data-cursor="pointer"
                  role="button"
                  tabIndex={0}
                >
                  <text>Cancel</text>
                </group>
              </Ripple>
              <Ripple>
                <group
                  data-contain=""
               //   data-fit="1"
                  data-ink-color="main-deep"
                  data-space-horizontal="20"
                  data-radius="15"
                  data-align="center"
                  data-justify="center"
                  data-background="main"
                  data-over-color="neutral-10"
                  data-color="main-text"
                  data-height="45"
                  data-interactive=""
                  data-cursor="pointer"
                  role="button"
                  tabIndex={0}
                >
                  <text>Update</text>
                </group>
              </Ripple>
            </group>
          </form>
        </group>

        <group
          data-contain=""
          data-radius="40"
       //   data-background="context"
          data-border=""

        >


          <group data-space="30" data-gap="30" flex-direction="column">

              <text
                data-wrap="wrap"
                data-line="1.5"
              //  data-opacity="60"
              //  data-length="200"
              >
               Share your thoughts to help us improve. Be as specific as possible to ensure we address your concerns effectively.
              </text>

            <Input
              size="large"
              type="text"
              label="Name"
              labelPosition="left"
              placeholder="Enter Your Full Name"
              dataLength="fit"
              name="name"
              autoComplete="additional-name"
            ></Input>

            <Input
              size="large"
              type="text"
              labelPosition="left"
          //   label="E-Mail"
              dataLength="fit"
              placeholder="Enter Your Email Address"
              name="email"
              autoComplete="home email"
            ></Input>

            <Input
              size="large"
              type="textarea"
             // label="Message"
              dataLength="fit"
              placeholder="Write Your Message"
              data-min-height="160"
              name="message"
            ></Input>

            <Ripple>
              <group
                data-contain=""
                data-ink-color="main-deep"
                data-space-horizontal="20"
                data-radius="15"
                data-align="center"
                data-justify="center"
                data-background="main"
                data-color="main-text"
                data-height="45"
                data-interactive=""
                data-cursor="pointer"
                role="button"
                tabIndex={0}
              >
                <text>Submit Feedback</text>
              </group>
            </Ripple>
          </group>
        </group>
      </group>
    </group>
  );
};
export default InputsAndForms;
