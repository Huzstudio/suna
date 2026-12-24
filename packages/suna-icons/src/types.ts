import type { SVGProps } from "react";

import type { IconVariant } from "./generated/types.js";

export interface IconProps extends Omit<
  SVGProps<SVGSVGElement>,
  "aria-hidden" | "children" | "dangerouslySetInnerHTML" | "viewBox"
> {
  /** Sets both dimensions. Explicit width and height take precedence. */
  size?: number | string;
  /** Uses the surrounding text color by default. */
  color?: string;
  /** Defaults to outline. */
  variant?: IconVariant;
}
