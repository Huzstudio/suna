import { createElement } from "react";
import type {
  ComponentPropsWithRef,
  ComponentPropsWithoutRef,
  CSSProperties,
  RefObject,
  ReactElement,
} from "react";

export type TextElement =
  | "span"
  | "p"
  | "div"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "strong"
  | "em"
  | "small";

export type TextSize =
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "display-xl"
  | "display-lg"
  | "display-md"
  | "display-sm"
  | "heading-h1"
  | "heading-h2"
  | "heading-h3"
  | "heading-h4"
  | "heading-h5"
  | "heading-h6"
  | "label-lg"
  | "label-md"
  | "label-sm"
  | "label-xs"
  | "caption-lg"
  | "caption-md"
  | "caption-sm"
  | "code-lg"
  | "code-md"
  | "code-sm"
  | "code-xs";

export type TextWeight =
  | "thin"
  | "extralight"
  | "light"
  | "regular"
  | "medium"
  | "semibold"
  | "bold"
  | "extrabold"
  | "black";

export type TextColor =
  | "default"
  | "secondary"
  | "muted"
  | "inverse"
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "info";

export type TextFamily = "sans" | "mono";
export type TextAlign = "start" | "center" | "end" | "justify";
export type TextWrap = "wrap" | "nowrap" | "balance" | "pretty";

type TextOwnProps = {
  size?: TextSize;
  weight?: TextWeight;
  color?: TextColor;
  family?: TextFamily;
  align?: TextAlign;
  truncate?: boolean;
  lineClamp?: number;
  tabularNums?: boolean;
  wrap?: TextWrap;
};

type TextLayoutProps =
  | { truncate: true; lineClamp?: never; wrap?: "nowrap" }
  | { truncate?: false; lineClamp: number; wrap?: "wrap" | "balance" | "pretty" }
  | { truncate?: false; lineClamp?: undefined; wrap?: TextWrap };

type NativeTextProps<E extends TextElement> = Omit<
  ComponentPropsWithoutRef<E>,
  keyof TextOwnProps | keyof TextLayoutProps | "as"
> & {
  ref?:
    | RefObject<HTMLElementTagNameMap[E] | null>
    | ((instance: HTMLElementTagNameMap[E] | null) => void)
    | null;
};

export type TextProps<E extends TextElement = "span"> = TextOwnProps &
  TextLayoutProps &
  NativeTextProps<E> & { as?: E };

type TextComponentProps<E extends TextElement> = TextProps<E> &
  (E extends "span" ? { as?: E } : { as: E });
type UnionToIntersection<Value> = (Value extends unknown ? (value: Value) => void : never) extends (
  value: infer Intersection,
) => void
  ? Intersection
  : never;
type TextComponent = UnionToIntersection<
  { [Element in TextElement]: (props: TextComponentProps<Element>) => ReactElement }[TextElement]
>;

function renderText<E extends TextElement = "span">(props: TextProps<E>): ReactElement {
  const {
    as = "span",
    size = "md",
    weight = "regular",
    color = "default",
    family = "sans",
    align,
    truncate = false,
    lineClamp,
    tabularNums = false,
    wrap,
    children,
    style,
    ...nativeProps
  } = props;

  if (lineClamp !== undefined && (!Number.isSafeInteger(lineClamp) || lineClamp < 1)) {
    throw new RangeError("Text lineClamp must be a positive safe integer");
  }
  if (truncate && lineClamp !== undefined) {
    throw new TypeError("Text truncate and lineClamp are mutually exclusive");
  }
  if (lineClamp !== undefined && (wrap as TextWrap | undefined) === "nowrap") {
    throw new TypeError("Text lineClamp cannot be combined with nowrap wrapping");
  }
  if (
    truncate &&
    (wrap as TextWrap | undefined) !== undefined &&
    (wrap as TextWrap | undefined) !== "nowrap"
  ) {
    throw new TypeError("Text truncate can only be combined with nowrap wrapping");
  }

  const computedStyle: CSSProperties | undefined =
    lineClamp === undefined ? style : { ...style, WebkitLineClamp: lineClamp };

  return createElement(
    as,
    {
      ...nativeProps,
      style: computedStyle,
      "data-suna-component": "text",
      "data-size": size,
      "data-weight": weight,
      "data-color": color,
      "data-family": family,
      "data-align": align,
      "data-truncate": truncate ? "" : undefined,
      "data-line-clamp": lineClamp,
      "data-tabular-nums": tabularNums ? "" : undefined,
      "data-wrap": wrap,
    } as ComponentPropsWithRef<E>,
    children,
  );
}

export const Text: TextComponent = renderText;
