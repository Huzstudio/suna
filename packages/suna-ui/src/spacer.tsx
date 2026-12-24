import type { ComponentPropsWithRef, ReactElement } from "react";

export type SpacerProps = Pick<
  ComponentPropsWithRef<"div">,
  "className" | "id" | "ref" | "style"
> & {
  /** Match the parent flex container's logical main axis. */
  axis: "inline" | "block";
  /** Minimum space on the chosen axis, expressed as a CSS length or CSS token. */
  minSize?: string;
};

export function Spacer({ axis, minSize, className, id, ref, style }: SpacerProps): ReactElement {
  return (
    <div
      aria-hidden="true"
      className={className}
      id={id}
      ref={ref}
      style={{
        ...(axis === "inline" ? { minInlineSize: minSize } : { minBlockSize: minSize }),
        ...style,
      }}
      data-suna-component="spacer"
      data-axis={axis}
    />
  );
}
