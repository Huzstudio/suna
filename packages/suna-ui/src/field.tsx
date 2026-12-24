import { cloneElement, createElement, useId } from "react";
import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { FormDescription } from "./form-description.js";
import { FormMessage } from "./form-message.js";
import { Label } from "./label.js";

export type FieldProps = Omit<
  ComponentPropsWithRef<"div">,
  "children" | "dangerouslySetInnerHTML"
> & {
  /** Visible text associated with the control. */
  label: ReactNode;
  /** A single form control that forwards id and ARIA attributes to its native control. */
  children: ReactElement;
  /** Optional supporting copy associated with the control. */
  description?: ReactNode;
  /** Validation error; takes precedence over success and marks the control invalid. */
  error?: ReactNode;
  /** Optional positive state message shown when there is no error. */
  success?: ReactNode;
  /** Optional localized required or optional cue. The native control owns required state. */
  indicator?: string;
  /** Override the generated control ID when an external reference is required. */
  controlId?: string;
};

function hasContent(content: ReactNode): boolean {
  return content !== null && content !== undefined && content !== false;
}

function mergeIdRefs(existing: unknown, additions: string[]): string | undefined {
  const ids = typeof existing === "string" ? existing.split(/\s+/).filter(Boolean) : [];
  const merged = [...new Set([...ids, ...additions])];
  return merged.length > 0 ? merged.join(" ") : undefined;
}

export function Field({
  children,
  className,
  controlId,
  description,
  error,
  id,
  indicator,
  label,
  success,
  ...props
}: FieldProps): ReactElement {
  const generatedId = useId();
  const childProps = children.props as Record<string, unknown>;
  const resolvedControlId =
    controlId ??
    (typeof childProps.id === "string" ? childProps.id : undefined) ??
    `${generatedId}-control`;
  const descriptionIsPresent = hasContent(description);
  const errorIsPresent = hasContent(error);
  const successIsPresent = hasContent(success) && !errorIsPresent;
  const messageIsPresent = errorIsPresent || successIsPresent;
  const descriptionId = `${generatedId}-description`;
  const messageId = `${generatedId}-message`;
  const describedBy = mergeIdRefs(childProps["aria-describedby"], [
    ...(descriptionIsPresent ? [descriptionId] : []),
    ...(messageIsPresent ? [messageId] : []),
  ]);
  const control = cloneElement(children as ReactElement<Record<string, unknown>>, {
    id: resolvedControlId,
    "aria-describedby": describedBy,
    "aria-invalid": errorIsPresent ? true : childProps["aria-invalid"],
    "aria-errormessage": errorIsPresent ? messageId : childProps["aria-errormessage"],
  });

  return createElement(
    "div",
    { ...props, className, id, "data-suna-component": "field" },
    createElement(Label, { htmlFor: resolvedControlId, indicator }, label),
    control,
    descriptionIsPresent || messageIsPresent
      ? createElement(
          "div",
          { "data-slot": "supporting" },
          descriptionIsPresent
            ? createElement(FormDescription, { id: descriptionId }, description)
            : null,
          errorIsPresent
            ? createElement(FormMessage, { id: messageId, intent: "error" }, error)
            : successIsPresent
              ? createElement(FormMessage, { id: messageId, intent: "success" }, success)
              : null,
        )
      : null,
  );
}
