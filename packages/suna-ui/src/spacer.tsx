import type { ComponentPropsWithRef, ReactElement } from "react";

export type SpacerProps = Pick<
  ComponentPropsWithRef<"div">,
  "className" | "id" | "ref" | "style"
> & {
  /** Match the parent flex container's logical main axis. */
  axis: "inline" | "block";
};

export function Spacer({ axis, className, id, ref, style }: SpacerProps): ReactElement {
  return (
    <div
      aria-hidden="true"
      className={className}
      id={id}
      ref={ref}
      style={style}
      data-suna-component="spacer"
      data-axis={axis}
    />
  );
}
