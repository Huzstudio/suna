import type { ComponentPropsWithRef, ReactElement } from "react";

export type FileInputProps = Omit<
  ComponentPropsWithRef<"input">,
  | "checked"
  | "children"
  | "dangerouslySetInnerHTML"
  | "defaultChecked"
  | "defaultValue"
  | "readOnly"
  | "role"
  | "size"
  | "src"
  | "type"
  | "value"
> & {
  invalid?: boolean;
};

/** The browser owns the FileList. Clear it with a native form reset or set the input ref's value to "". */
export function FileInput({ invalid, ...nativeProps }: FileInputProps): ReactElement {
  return (
    <input
      {...nativeProps}
      data-suna-component="file-input"
      aria-invalid={invalid || nativeProps["aria-invalid"]}
      type="file"
    />
  );
}
