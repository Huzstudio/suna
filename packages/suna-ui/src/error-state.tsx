import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";

export type ErrorStateProps = Omit<ComponentPropsWithRef<"div">, "title" | "children"> & {
  title: string;
  description: string;
  icon: ReactElement;
  recovery?: string;
  /** The host owns the retry lifecycle and its resulting state. */
  retry?: ReactNode;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  announcement?: "off" | "polite" | "assertive";
};

export function ErrorState({
  title,
  description,
  icon,
  recovery,
  retry,
  headingLevel = 2,
  announcement = "off",
  ...props
}: ErrorStateProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <div {...props} data-suna-component="error-state" data-retryable={retry != null || undefined}>
      <span data-slot="icon" aria-hidden="true" inert>
        {icon}
      </span>
      <div
        data-slot="content"
        aria-live={announcement}
        aria-atomic={announcement !== "off" || undefined}
      >
        <Heading data-slot="title">{title}</Heading>
        <p data-slot="description">{description}</p>
        {recovery != null && <p data-slot="recovery">{recovery}</p>}
      </div>
      {retry != null && <div data-slot="action">{retry}</div>}
    </div>
  );
}
