import React from "react";
import Ripple from "../Ripple";

interface ConfigToggleProps {
  label: string;
  /** Short explanation, dimmed before the checkbox */
  hint?: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Dims the content (not the border) and can't be pressed or focused */
  disabled?: boolean;
}

// Config toggle (pairs with ConfigSelect, ConfigSlider and ConfigSwap): a bordered bar with the label
// on the left and an optional hint and a simple checkbox on the right. Each press flips it. Fills its parent; wrap it in
// data-width="auto" to fit its content
const ConfigToggle: React.FC<ConfigToggleProps> = ({
  label,
  hint,
  checked,
  onChange,
  disabled = false,
}) => {
  const flip = () => {
    // It can still hold focus from before it was disabled
    if (disabled) return;
    onChange(!checked);
  };

  return (
    <group
      data-space="3"
      data-radius="15"
      data-border=""
      data-contain=""
      data-name="check-box-simple"
      data-background={disabled ? undefined : "fg-secondary"}
    >
      <Ripple>
        <group
          data-ink-color="neutral-light"
          data-gap="15"
          data-wrap="no"
          data-height="40"
          data-align="center"
          data-space-horizontal="15"
          data-space-right="10"
          data-radius="12"
          data-contain=""
          data-interactive=""
          data-over-color="neutral"
          data-cursor="pointer"
          data-opacity={disabled ? "40" : undefined}
          data-disabled={disabled ? "true" : undefined}
          role="switch"
          aria-checked={checked}
          aria-disabled={disabled}
          aria-label={label}
          tabIndex={disabled ? -1 : 0}
          onClick={flip}
          onKeyDown={(e: React.KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              flip();
            }
          }}
        >
          <group data-width="auto">
            <text data-ellipsis="">{label}</text>
          </group>
          <group
            data-width="auto"
            data-position="right"
            data-align="center"
            data-gap="15"
            data-wrap="no"
          >
            {hint !== undefined && (
              <>
                <text data-ellipsis="" data-opacity="30">
                  {hint}
                </text>
                <separator data-vertical="" data-height="20"></separator>
              </>
            )}
            <group
              data-interact=""
              data-width="auto"
              checkbox=""
              simple=""
              data-checked={checked ? "true" : "false"}
              data-opacity={disabled ? "30" : undefined}
            >
              <box>
                <check> </check>
              </box>
            </group>
          </group>
        </group>
      </Ripple>
    </group>
  );
};

export default ConfigToggle;
