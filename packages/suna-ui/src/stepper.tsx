import { useId } from "react";
import type { ComponentPropsWithRef, ReactElement } from "react";

export type StepperOrientation = "horizontal" | "vertical";
export type StepperState = "completed" | "current" | "upcoming";

export type StepperStep = {
  /** Unique within the stepper and stable when the list is reordered. */
  id: string;
  title: string;
  description?: string;
  completed?: boolean;
  /** Supply only for an available navigation destination. */
  href?: string;
};

export type StepperProps = Omit<
  ComponentPropsWithRef<"ol">,
  "children" | "dangerouslySetInnerHTML" | "reversed" | "role" | "start" | "type"
> & {
  steps: readonly StepperStep[];
  /** Omit when the process has no current step. */
  currentStepId?: string;
  orientation?: StepperOrientation;
  /** Localized, visible labels for the three step states. */
  statusLabels: Readonly<Record<StepperState, string>>;
};

export function Stepper({
  steps,
  currentStepId,
  orientation = "horizontal",
  statusLabels,
  ...listProps
}: StepperProps): ReactElement {
  const listId = useId();
  const currentIndex = steps.findIndex((step) => step.id === currentStepId);

  return (
    <ol {...listProps} role="list" data-suna-component="stepper" data-orientation={orientation}>
      {steps.map((step, index) => {
        const current = index === currentIndex;
        const state = current ? "current" : step.completed ? "completed" : "upcoming";
        const href = step.href?.trim();
        const linked = Boolean(href && href !== "#");
        const titleId = `${listId}-${index}-title`;
        const descriptionId = `${listId}-${index}-description`;
        const statusId = `${listId}-${index}-status`;
        const content = (
          <>
            <span data-slot="marker" aria-hidden="true">
              {index + 1}
            </span>
            <span data-slot="content">
              <span data-slot="title" id={titleId}>
                {step.title}
              </span>
              {step.description && (
                <span data-slot="description" id={descriptionId}>
                  {step.description}
                </span>
              )}
              <span data-slot="status" id={statusId}>
                {statusLabels[state]}
              </span>
            </span>
          </>
        );

        return (
          <li
            key={step.id}
            data-state={state}
            aria-current={current && !linked ? "step" : undefined}
          >
            {linked ? (
              <a
                data-slot="step"
                href={href}
                aria-current={current ? "step" : undefined}
                aria-labelledby={titleId}
                aria-describedby={step.description ? `${descriptionId} ${statusId}` : statusId}
              >
                {content}
              </a>
            ) : (
              <span data-slot="step">{content}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
