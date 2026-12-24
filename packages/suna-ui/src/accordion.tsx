"use client";

import { createContext, useContext, useId, useLayoutEffect, useRef, useState } from "react";
import type { ComponentPropsWithRef, ReactNode, Ref } from "react";
import {
  createAccordionPanelFocusEffect,
  applyAccordionToggle,
  createAccordionTriggerHandler,
  moveTriggerFocus,
} from "./internal/interaction.js";

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

type AccordionSelection =
  | {
      multiple?: false;
      value: string | null;
      defaultValue?: never;
      onValueChange?: (value: string | null) => void;
    }
  | {
      multiple?: false;
      value?: undefined;
      defaultValue?: string | null;
      onValueChange?: (value: string | null) => void;
    }
  | {
      multiple: true;
      value: readonly string[];
      defaultValue?: never;
      onValueChange?: (value: string[]) => void;
    }
  | {
      multiple: true;
      value?: undefined;
      defaultValue?: readonly string[];
      onValueChange?: (value: string[]) => void;
    };

type NativeAccordionProps = Omit<ComponentPropsWithRef<"div">, "defaultValue" | "value">;

export type AccordionProps = NativeAccordionProps &
  AccordionSelection & {
    headingLevel?: HeadingLevel;
    /** Draw an outer border around the group. */
    bordered?: boolean;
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
  expandedValues: readonly string[];
  headingLevel: HeadingLevel;
  toggle: (value: string) => void;
}

const AccordionContext = createContext<AccordionState | null>(null);

export function Accordion({
  value,
  defaultValue,
  multiple,
  bordered,
  headingLevel = 3,
  onValueChange,
  children,
  ...props
}: AccordionProps) {
  const [internalValue, setInternalValue] = useState<string | readonly string[] | null>(
    defaultValue ?? null,
  );
  const selection = value === undefined ? internalValue : value;
  const expandedValues = typeof selection === "string" ? [selection] : (selection ?? []);

  function toggle(itemValue: string) {
    if (multiple) {
      const next = expandedValues.includes(itemValue)
        ? expandedValues.filter((item) => item !== itemValue)
        : [...expandedValues, itemValue];
      if (value === undefined) setInternalValue(next);
      onValueChange?.(next);
      return;
    }

    applyAccordionToggle({
      controlledValue: value,
      expandedValue: expandedValues[0] ?? null,
      itemValue,
      onValueChange,
      setInternalValue,
    });
  }

  return (
    <AccordionContext value={{ expandedValues, headingLevel, toggle }}>
      <div {...props} data-suna-component="accordion" data-bordered={bordered || undefined}>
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
  const expanded = accordion?.expandedValues.includes(value) ?? false;

  useLayoutEffect(() => {
    createAccordionPanelFocusEffect(panelRef, expanded, triggerId)();
    if (panelRef.current) panelRef.current.inert = !expanded;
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
