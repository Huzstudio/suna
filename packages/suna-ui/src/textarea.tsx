import type { ComponentPropsWithRef } from "react";

export type TextareaSize = "sm" | "md" | "lg" | "xl";
export type TextareaResize = "vertical" | "none";

export interface TextareaProps extends Omit<
  ComponentPropsWithRef<"textarea">,
  "children" | "dangerouslySetInnerHTML"
> {
  size?: TextareaSize;
  resize?: TextareaResize;
}

export function Textarea({ size = "md", resize = "vertical", ...nativeProps }: TextareaProps) {
  return (
    <textarea
      {...nativeProps}
      data-suna-component="textarea"
      data-size={size}
      data-resize={resize}
    />
  );
}
