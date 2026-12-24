import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";

export type ResultVariant = "success" | "error" | "neutral";

export type ResultProps = Omit<ComponentPropsWithRef<"div">, "title" | "children"> & {
  title: string;
  summary: string;
  icon: ReactElement;
  action?: ReactNode;
  variant?: ResultVariant;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  announcement?: "off" | "polite" | "assertive";
};

export function Result({
  title,
  summary,
  icon,
  action,
  variant = "neutral",
  headingLevel = 2,
  announcement = "off",
  ...props
}: ResultProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <div {...props} data-suna-component="result" data-variant={variant}>
      <span data-slot="icon" aria-hidden="true" inert>
        {icon}
      </span>
      <div
        data-slot="content"
        aria-live={announcement}
        aria-atomic={announcement !== "off" || undefined}
      >
        <Heading data-slot="title">{title}</Heading>
        <p data-slot="summary">{summary}</p>
      </div>
      {action != null && <div data-slot="action">{action}</div>}
    </div>
  );
}
