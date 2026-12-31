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

export type FileDropzoneProps = FileInputProps & { label: string };

/** The entire target is a native file picker, including keyboard and drag/drop handling. */
export function FileDropzone({ label, ...props }: FileDropzoneProps): ReactElement {
  return (
    <label data-suna-component="file-dropzone">
      <span>{label}</span>
      <FileInput {...props} />
    </label>
  );
}
