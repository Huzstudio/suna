import type { ComponentPropsWithRef } from "react";

export type SkeletonVariant = "text" | "avatar" | "control" | "card";
export type SkeletonTextSize = "xs" | "sm" | "md" | "lg";

type SkeletonShape =
  | { variant?: "text"; size?: SkeletonTextSize }
  | { variant: Exclude<SkeletonVariant, "text">; size?: never };

export type SkeletonProps = Pick<
  ComponentPropsWithRef<"span">,
  "className" | "id" | "ref" | "style"
> &
  SkeletonShape;

export function Skeleton({
  variant = "text",
  size = "md",
  className,
  id,
  ref,
  style,
}: SkeletonProps) {
  return (
    <span
      id={id}
      ref={ref}
      className={className}
      style={style}
      data-suna-component="skeleton"
      data-variant={variant}
      data-size={variant === "text" ? size : undefined}
      aria-hidden="true"
    />
  );
}
