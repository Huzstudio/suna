import type { ReactNode } from "react";

import type { IconProps } from "../types.js";

interface IconSvgProps {
  props: Omit<IconProps, "variant">;
  viewBox: string;
  geometryProps?: Pick<
    IconProps,
    | "fill"
    | "stroke"
    | "strokeWidth"
    | "strokeMiterlimit"
    | "strokeLinecap"
    | "strokeLinejoin"
    | "fillRule"
    | "clipRule"
    | "display"
  >;
  children: ReactNode;
}

export function IconSvg({ props, viewBox, geometryProps, children }: IconSvgProps) {
  const {
    size = 20,
    width = size,
    height = size,
    color = "currentColor",
    role = "img",
    "aria-label": label,
    "aria-labelledby": labelledBy,
    ...svgProps
  } = props;
  const named = Boolean(label?.trim() || labelledBy?.trim());

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      {...geometryProps}
      {...svgProps}
      viewBox={viewBox}
      width={width}
      height={height}
      color={color}
      role={named ? role : undefined}
      aria-hidden={named ? undefined : true}
      aria-label={label}
      aria-labelledby={labelledBy}
      focusable={svgProps.focusable ?? "false"}
    >
      {children}
    </svg>
  );
}
