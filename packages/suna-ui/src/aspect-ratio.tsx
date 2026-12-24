import type { ComponentPropsWithRef, CSSProperties, ReactElement } from "react";

export type AspectRatioProps = Omit<ComponentPropsWithRef<"div">, "dangerouslySetInnerHTML"> & {
  /** A finite, positive width-to-height ratio. */
  ratio: number;
  /** Clip overflowing media when the frame is intended for non-interactive content. */
  clip?: boolean;
};

export function AspectRatio({
  ratio,
  clip = false,
  children,
  style,
  ...nativeProps
}: AspectRatioProps): ReactElement {
  if (!Number.isFinite(ratio) || ratio <= 0) {
    throw new RangeError("AspectRatio ratio must be finite and positive");
  }

  const frameStyle: CSSProperties & { "--suna-aspect-ratio": number } = {
    ...style,
    "--suna-aspect-ratio": ratio,
  };

  return (
    <div
      {...nativeProps}
      data-suna-component="aspect-ratio"
      data-clip={clip ? "" : undefined}
      style={frameStyle}
    >
      <div data-suna-part="content">{children}</div>
    </div>
  );
}
