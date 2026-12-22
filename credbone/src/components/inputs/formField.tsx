import { ReactElement, HTMLAttributes, PropsWithChildren } from "react";
//import useTranslation from "../../../utils/hooks/useTranslation";

export type LabelPosition = "left";

export interface FormFieldProps {
  label?: string;
  dataLength?: string;
  translateLabel?: boolean;
  suffix?: ReactElement;
  prefixContent?: ReactElement;
  icon?: any;
  labelPosition?: LabelPosition;
  borderLess?: boolean;
  error?: string;
  invalid?: boolean;
  size?: string;
}
export const FormField: React.FC<
  PropsWithChildren<FormFieldProps & HTMLAttributes<HTMLElement>>
> = ({
  icon,
  label,
  translateLabel = true,
  suffix,
  prefixContent,
  children,
  dataLength,
  labelPosition,
  borderLess = false,
  error,
  invalid,
  size,
  ...rest
}) => {
 // const { t } = useTranslation();
  const labelText = label && translateLabel ? (label) : label;
  return (
    <group
      data-name="field"
      data-label={labelPosition}
      data-invalid={invalid ? "true" : undefined}
      data-length={dataLength}
      data-size={size}
      {...rest}
    >
      <label
        data-name="field-box"
        data-error={error ? "true" : undefined}
      >
        {!labelPosition && labelText && (
          <group data-name="field-label" data-wrap="no" >
            <text data-ellipsis="">{labelText}</text>
          </group>
        )}

        <group data-name="field-content" data-wrap="no">
          {prefixContent}
          {icon && (
            <>
              <group data-align="center" data-direction="column" data-length="input">{icon}</group>
              {!borderLess && (
                <separator data-vertical="" data-height="20"></separator>
              )}
            </>
          )}
          {labelPosition === "left" && labelText && (
            <group data-name="field-label" data-wrap="no" data-width="auto">
              <text data-margin="input" data-ellipsis="">
                {labelText}
              </text>
              <separator data-vertical="" data-height="20"></separator>
            </group>
          )}

          {children}
          {suffix}

          {!borderLess && <group data-name="field-frame" />}
        </group>
        {error ? <errormessage>{error}</errormessage> : null}
      </label>
    </group>
  );
};
