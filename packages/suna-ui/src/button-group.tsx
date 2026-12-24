import type { ComponentPropsWithRef } from "react";

export type ButtonGroupSize = "sm" | "md" | "lg" | "xl";

type GroupName =
  | { "aria-label": string; "aria-labelledby"?: string }
  | { "aria-label"?: string; "aria-labelledby": string };

export type ButtonGroupProps = Omit<
  ComponentPropsWithRef<"div">,
  "aria-label" | "aria-labelledby" | "role" | "tabIndex"
> &
  GroupName & {
    /** Common size for every item. @defaultValue "md" */
    size?: ButtonGroupSize;
    /** Allows the items to flow onto additional rows. @defaultValue false */
    wrap?: boolean;
  };

/** Groups direct ButtonGroupItem children with a shared size and appearance. */
export function ButtonGroup({ size = "md", wrap = false, ...props }: ButtonGroupProps) {
  if (!props["aria-label"]?.trim() && !props["aria-labelledby"]?.trim()) {
    throw new TypeError("ButtonGroup requires an accessible name");
  }

  return (
    <div
      {...props}
      role="group"
      tabIndex={undefined}
      data-suna-component="button-group"
      data-size={size}
      data-wrap={wrap || undefined}
    />
  );
}

export type ButtonGroupItemProps = Omit<ComponentPropsWithRef<"button">, "role">;

/** A native action. Set type explicitly for a submit or reset action. */
export function ButtonGroupItem({ type = "button", ...props }: ButtonGroupItemProps) {
  return <button {...props} type={type} role={undefined} data-suna-component="button-group-item" />;
}
