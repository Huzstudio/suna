import type { ComponentPropsWithRef } from "react";

export type TagSize = "sm" | "md" | "lg" | "xl";
export type TagTone = "neutral" | "info" | "success" | "warning" | "error";

export interface TagProps extends ComponentPropsWithRef<"span"> {
  size?: TagSize;
  tone?: TagTone;
  children: string;
}

export function Tag({ size = "md", tone = "neutral", children, ...props }: TagProps) {
  return (
    <span {...props} data-suna-component="tag" data-size={size} data-tone={tone}>
      {children}
    </span>
  );
}
