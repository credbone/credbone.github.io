import React, { ReactNode, useState } from "react";

import { ArrowUp, Key, Mail, Mic, Sparkles, WandSparkles, X } from "lucide-react";

import Input, { Password } from "../../components/inputs/input";
import { IconCopy, IconSearch } from "../../components/icon/credIcons";
import Ripple from "../../components/Ripple";
import Tooltip from "../../components/tooltip";
import { useSnackbar } from "../../components/snackbar/SnackbarContainer";

interface InputVariant {
  title: string;
  content: ReactNode;
  hint?: string;
}

interface SuffixActionProps {
  label: string;
  icon: ReactNode;
  onClick?: () => void;
}

const SuffixAction: React.FC<SuffixActionProps> = ({ label, icon, onClick }) => (
<group data-length="input" data-space="3" data-height="fit">
    <group
data-radius="10"
    data-shrink="no"
    data-contain=""
    data-height="fit"
    
    
  >
    <Tooltip content={label}>
      <group  data-height="fit">
        <Ripple>
          <group
            data-align="center"
            data-height="fit"
            data-cursor="pointer"
            data-direction="column"
            data-justify="center"
            data-interactive=""
            data-over-color="neutral"
            data-ink-color="neutral-light"
            role="button"
            aria-label={label}
            onClick={onClick}
          >
            <group data-interact="" data-width="auto">
              <icon>{icon}</icon>
            </group>
          </group>
        </Ripple>
      </group>
    </Tooltip>
  </group>
</group>
);

interface TextAddonProps {
  children: ReactNode;
  position: "start" | "end";
  square?: boolean;
}

const TextAddon: React.FC<TextAddonProps> = ({ children, position, square }) => (
  <group data-shrink="no" data-height="fit" data-width="auto" data-wrap="no">
    {position === "end" && (
      <separator data-vertical="" data-height="fit"></separator>
    )}
    <group
      data-width="auto"
      data-space-horizontal="input"
      data-min-length={square ? "input" : undefined}
      data-align="center"
      data-justify="center"
    >
      <text data-line="1" data-opacity="40">
        {children}
      </text>
    </group>
    {position === "start" && (
      <separator data-vertical="" data-height="fit"></separator>
    )}
  </group>
);

const ClearableSearch: React.FC = () => {
  const [value, setValue] = useState("Input components");

  return (
    <Input
      name="variant-clearable"
      size="large"
      type="search"
      autoComplete="off"
      icon={<IconSearch size={20} />}
      placeholder="Search..."
      dataLength="fit"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      suffix={
        value ? (
          <SuffixAction
            label="Clear"
            icon={<X size={20} />}
            onClick={() => setValue("")}
          />
        ) : undefined
      }
    />
  );
};

const CopyField: React.FC = () => {
  const { addSnackbar } = useSnackbar();
  const value = "https://credbone.com/share/x7Kp2Q";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      addSnackbar(<text>Link copied</text>, 1500, "input-copy", true);
    } catch {
      addSnackbar(<text>Couldn't copy the link</text>, 1500, "input-copy", true);
    }
  };

  return (
    <Input
      name="variant-copy"
      size="large"
      type="text"
      readOnly
      value={value}
      dataLength="fit"
      suffix={
        <SuffixAction label="Copy" icon={<IconCopy size={20} />} onClick={handleCopy} />
      }
    />
  );
};

const AskAIField: React.FC = () => {
  const { addSnackbar } = useSnackbar();
  const [value, setValue] = useState("");
  const canSend = value.trim().length > 0;

  const handleSend = () => {
    if (!canSend) return;
    addSnackbar(<text>Message sent</text>, 1500, "input-ask-ai", true);
    setValue("");
  };

  return (
    <Input
      name="variant-ask-ai"
      size="large"
      type="text"
      autoComplete="off"
      icon={<Sparkles size={20} />}
      placeholder="Ask anything..."
      dataLength="fit"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") handleSend();
      }}
      suffix={
        <group
          data-width="auto"
          data-height="fit"
          data-shrink="no"
          data-align="center"
          data-space="5"
        >
          <Tooltip content="Send">
            <group data-width="auto">
              <Ripple>
                <group
                  data-length="35"
                  data-height="35"
                  data-radius="full"
                  data-contain=""
                  data-align="center"
                  data-justify="center"
                  data-background="main"
                  data-color="main-text"
                  data-ink-color="main-deep"
                  data-interactive=""
                  data-cursor="pointer"
                  data-opacity={canSend ? undefined : "40"}
                  data-disabled={canSend ? undefined : "true"}
                  aria-disabled={!canSend}
                  role="button"
                  aria-label="Send"
                  tabIndex={canSend ? 0 : -1}
                  onClick={handleSend}
                >
                  <icon>
                    <ArrowUp size={20} />
                  </icon>
                </group>
              </Ripple>
            </group>
          </Tooltip>
        </group>
      }
    />
  );
};

const ImproveWritingField: React.FC = () => {
  const { addSnackbar } = useSnackbar();
  const draft = "hey can u send me the report by tmrw";
  const improved = "Could you send me the report by tomorrow?";
  const [value, setValue] = useState(draft);

  const handleImprove = () => {
    if (!value.trim()) return;
    if (value === improved) {
      addSnackbar(<text>Already looks good</text>, 1500, "input-improve", true);
      return;
    }
    setValue(improved);
    addSnackbar(<text>Writing improved</text>, 1500, "input-improve", true);
  };

  return (
    <Input
      name="variant-improve"
      size="large"
      type="text"
      autoComplete="off"
      placeholder="Write something..."
      dataLength="fit"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      suffix={
        <SuffixAction
          label="Improve Writing"
          icon={<WandSparkles size={20} />}
          onClick={handleImprove}
        />
      }
    />
  );
};

const variants: InputVariant[] = [
  {
    title: "Simple Field",
    content: (
      <Input
        name="variant-simple"
        size="large"
        type="text"
        autoComplete="off"
        placeholder="Enter value"
        dataLength="fit"
      />
    ),
  },
  {
    title: "Disabled State",
    content: (
      <Input
        name="variant-disabled"
        size="large"
        type="text"
        placeholder="Placeholder"
        defaultValue="Read only value"
        dataLength="fit"
        disabled
      />
    ),
  },
  {
    title: "Search Field",
    content: (
      <Input
        name="variant-search"
        size="large"
        type="search"
        autoComplete="off"
        icon={<IconSearch size={20} />}
        placeholder="Search..."
        dataLength="fit"
        suffix={<SuffixAction label="Voice Search" icon={<Mic size={20} />} />}
      />
    ),
  },
  {
    title: "Password Field",
    content: (
      <Password
        name="variant-password"
        size="large"
        icon={<Key size={20} />}
        placeholder="Password"
        dataLength="fit"
      />
    ),
  },
  {
    title: "URL Field",
    content: (
      <Input
        name="variant-url"
        size="large"
        type="text"
        inputMode="url"
        autoComplete="off"
        placeholder="example.com"
        dataLength="fit"
        prefixContent={<TextAddon position="start">https://</TextAddon>}
      />
    ),
  },
  {
    title: "Email Field",
    content: (
      <Input
        name="variant-email"
        size="large"
        type="email"
        autoComplete="off"
        icon={<Mail size={20} />}
        placeholder="name@example.com"
        dataLength="fit"
      />
    ),
  },
  {
    title: "Clearable Search",
    content: <ClearableSearch />,
  },
  {
    title: "Copy Field",
    content: <CopyField />,
  },
  {
    title: "Side Label",
    content: (
      <Input
        name="variant-side-label"
        size="large"
        type="text"
        autoComplete="off"
        label="Name"
        labelPosition="left"
        placeholder="Full name"
        dataLength="fit"
      />
    ),
  },
  {
    title: "Prefix & Suffix",
    content: (
      <Input
        name="variant-prefix-suffix"
        size="large"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0.00"
        dataLength="fit"
        prefixContent={<TextAddon position="start" square>$</TextAddon>}
        suffix={<TextAddon position="end">USD</TextAddon>}
      />
    ),
    hint: "Amount in US dollars.",
  },
  {
    title: "Subscribe Field",
    content: (
      <Input
        name="variant-subscribe"
        size="large"
        type="email"
        autoComplete="off"
        placeholder="name@example.com"
        dataLength="fit"
        suffix={
          <group
            data-width="auto"
            data-height="fit"
            data-shrink="no"
            data-space="3"
          >
            <group
              data-width="auto"
              data-height="fit"
              data-radius="10"
              data-contain=""
            >
              <Ripple>
                <group
                  data-width="auto"
                  data-height="fit"
                  data-space-horizontal="input"
                  data-align="center"
                  data-wrap="no"
                  data-background="main"
                  data-color="main-text"
                  data-ink-color="main-deep"
                  data-cursor="pointer"
                  data-interactive=""
                  role="button"
                  tabIndex={0}
                >
                  <text data-line="1">Subscribe</text>
                </group>
              </Ripple>
            </group>
          </group>
        }
      />
    ),
    hint: "Unsubscribe anytime.",
  },
  // TODO: custom input radius, then re-enable Ask AI as a pill field.
  // - Add a `radius` prop to FormField / Input (5, 10, 15, 20, 30, 40, full).
  // - Field root gets data-input-radius; inputs.css overrides --input-radius per
  //   value via [data-name="field"], so frame, suffix corners and buttons follow.
  // - Inset actions (SuffixAction, password toggle, Subscribe) use a new
  //   data-radius="input-inset" = calc(var(--input-radius) - 3px).
  // {
  //   title: "Ask AI",
  //   content: <AskAIField />,
  // },
  {
    title: "Improve Writing",
    content: <ImproveWritingField />,
    hint: "Polish text with the wand.",
  },
];

const InputsVariants: React.FC = () => {
  return (
    <group
      data-radius="40"
      data-contain=""
      data-border="inset"
      data-gap="1"
      data-type="grid"
      data-grid-template="300"
      data-background="context"
    >
      {variants.map((item, index) => (
        <group
          key={index}
          data-direction="column"
          data-wrap="no"
          data-border=""
          data-space="40"
          data-gap="30"
      //    data-min-height="240"
       //  data-background="fg"
        >
          <group data-direction="column" data-gap="10" data-wrap="no">
            <text data-contain="" data-opacity="30" data-font-feature="tnum">
              {index + 1 < 10 ? `0${index + 1}` : index + 1}
            </text>
            <text>{item.title}</text>
          </group>

          <group data-position="bottom" data-direction="column" data-gap="10">
            {item.content}
            {item.hint && (
              <text data-wrap="wrap" data-opacity="50" data-space-horizontal="10">
                {item.hint}
              </text>
            )}
          </group>
        </group>
      ))}
    </group>
  );
};
export default InputsVariants;
