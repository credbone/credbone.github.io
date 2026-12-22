import React, { useState } from "react";

import Input, { Password } from "../../components/inputs/input";
import { IconSearch } from "../../components/icon/credIcons";
import Ripple from "../../components/Ripple";

import { ArrowRight, Key } from "lucide-react";
import sectionImage from "../../styles/images/samples/wide_res_66.webp";

const MESSAGE_MAX_LENGTH = 150;

const InputsBasics: React.FC = () => {
  const [message, setMessage] = useState("");

  return (
    <group data-gap="30" data-align="start">
      <group>
        <picture
          data-radius="50"
          data-contain=""
          data-brightness="adaptive"
          data-background="grey-light"
          data-position="absolute"
          data-object-position="right"
        >
          <img src={sectionImage} alt="" />
        </picture>

        <group data-space="15">
          <group
            data-length="autofit-600"
            data-radius="35"
            data-contain=""
            data-space="20"
            data-gap="20"
            data-backdrop="20-adaptive"
          >
            <group
              data-direction="column"
              data-gap="10"
              data-space="15"
              data-length="360"
              data-max-length="fit"
            >
              <Input
                name="demo"
               // borderLess={true}
                icon={<IconSearch size={20} />}
                size="large"
                type="text"
                placeholder="Placeholder"
                dataLength="fit"
                suffix={
                  <group data-length="input" data-space="3" data-height="fit" data-shrink="no">
                    <group data-radius="10" data-contain="" data-height="fit">
                      <Ripple>
                        <group
                          data-align="center"
                          data-justify="center"
                          data-height="fit"
                          data-cursor="pointer"
                          data-interactive=""
                          data-over-color="neutral"
                          data-ink-color="neutral-light"
                          role="button"
                          aria-label="Submit"
                          tabIndex={0}
                        >
                          <icon>
                            <ArrowRight size={20} />
                          </icon>
                        </group>
                      </Ripple>
                    </group>
                  </group>
                }
              ></Input>
            </group>

            <separator data-vertical="adaptive" data-height=""></separator>

            <group
              data-space="15"
              data-length="300"
              data-max-length="fit"
              data-align="center"
            >
              <text data-wrap="wrap" data-line="1.5" data-opacity="60">
                Text fields let people enter and edit text in forms and dialogs.
              </text>
            </group>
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
            //  labelPosition="left"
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
              maxLength={MESSAGE_MAX_LENGTH}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            ></Input>
            <group
              data-justify="end"
              data-space-horizontal="input"
              data-opacity="50"
            >
              <text data-font-feature="tnum">
                {message.length}/{MESSAGE_MAX_LENGTH}
              </text>
            </group>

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
export default InputsBasics;
