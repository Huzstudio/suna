"use client";

import { createContext, useContext, useId, useLayoutEffect, useRef, useState } from "react";
import type { ComponentPropsWithRef, ReactNode, Ref } from "react";
import {
  createAccordionPanelFocusEffect,
  createAccordionToggleHandler,
  createAccordionTriggerHandler,
  moveTriggerFocus,
} from "./internal/interaction.js";

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

type AccordionSelection =
  | { value: string | null; defaultValue?: never }
  | { value?: undefined; defaultValue?: string | null };

type NativeAccordionProps = Omit<ComponentPropsWithRef<"div">, "defaultValue" | "value">;

export type AccordionProps = NativeAccordionProps &
  AccordionSelection & {
    headingLevel?: HeadingLevel;
    onValueChange?: (value: string | null) => void;
  };

export interface AccordionItemProps extends NativeAccordionProps {
  /** A stable value unique within the nearest Accordion. */
  value: string;
  /** The visible trigger label. Use non-interactive phrasing content. */
  label: ReactNode;
  /** A decorative icon without interactive descendants. */
  leadingIcon?: ReactNode;
  disabled?: boolean;
  triggerRef?: Ref<HTMLButtonElement>;
}

interface AccordionState {
  value: string | null;
  headingLevel: HeadingLevel;
  toggle: (value: string) => void;
}

const AccordionContext = createContext<AccordionState | null>(null);

export function Accordion({
  value,
  defaultValue = null,
  headingLevel = 3,
  onValueChange,
  children,
  ...props
}: AccordionProps) {
  const [internalValue, setInternalValue] = useState<string | null>(defaultValue);
  const expandedValue = value === undefined ? internalValue : value;

  const toggle = createAccordionToggleHandler({
    controlledValue: value,
    expandedValue,
    onValueChange,
    setInternalValue,
  });

  return (
    <AccordionContext value={{ value: expandedValue, headingLevel, toggle }}>
      <div {...props} data-suna-component="accordion">
        {children}
      </div>
    </AccordionContext>
  );
}

export function AccordionItem({
  value,
  label,
  leadingIcon,
  disabled = false,
  triggerRef,
  children,
  ...props
}: AccordionItemProps) {
  const accordion = useContext(AccordionContext);
  const id = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerId = `${id}-trigger`;
  const panelId = `${id}-panel`;
  const expanded = accordion?.value === value;

  useLayoutEffect(() => {
    createAccordionPanelFocusEffect(panelRef, expanded, triggerId)();
  }, [expanded, triggerId]);

  if (!accordion) throw new Error("AccordionItem must be rendered inside an Accordion");

  const Heading = `h${accordion.headingLevel}` as const;
  return (
    <div {...props} data-slot="accordion-item">
      <Heading data-slot="accordion-heading">
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          data-slot="accordion-trigger"
          aria-expanded={expanded}
          aria-controls={panelId}
          disabled={disabled}
          onClick={createAccordionTriggerHandler(accordion.toggle, value)}
          onKeyDown={moveTriggerFocus}
        >
          {leadingIcon != null && (
            <span aria-hidden="true" data-slot="accordion-leading-icon">
              {leadingIcon}
            </span>
          )}
          <span data-slot="accordion-label">{label}</span>
          <span aria-hidden="true" data-slot="accordion-chevron" />
        </button>
      </Heading>
      <div
        ref={panelRef}
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        data-slot="accordion-panel"
        hidden={!expanded}
      >
        <div data-slot="accordion-panel-clip">
          <div data-slot="accordion-content">{children}</div>
        </div>
      </div>
    </div>
  );
}
