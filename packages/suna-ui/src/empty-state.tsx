import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";

export type EmptyStateProps = Omit<ComponentPropsWithRef<"div">, "title" | "children"> & {
  title: string;
  description: string;
  icon?: ReactElement;
  action?: ReactNode;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  announcement?: "off" | "polite";
};

export function EmptyState({
  title,
  description,
  icon,
  action,
  headingLevel = 2,
  announcement = "off",
  ...props
}: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <div {...props} data-suna-component="empty-state">
      {icon && (
        <span data-slot="icon" aria-hidden="true" inert>
          {icon}
        </span>
      )}
      <div
        data-slot="content"
        aria-live={announcement}
        aria-atomic={announcement === "polite" || undefined}
      >
        <Heading data-slot="title">{title}</Heading>
        <p data-slot="description">{description}</p>
      </div>
      {action != null && <div data-slot="action">{action}</div>}
    </div>
  );
}
