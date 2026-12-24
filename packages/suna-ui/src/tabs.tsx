"use client";

import { useId, useState } from "react";
import type { ComponentPropsWithRef, FocusEvent, ReactElement, ReactNode } from "react";
import { RovingFocusProvider, useRovingFocusItem } from "./primitives/roving-focus/index.js";

export type TabsOrientation = "horizontal" | "vertical";
export type TabsSize = "sm" | "md" | "lg";

export type TabsItem<Value extends string = string> = {
  /** Stable, unique value for selection and focus registration. */
  value: Value;
  /** Visible, accessible name for the tab. */
  label: string;
  /** Content rendered in the associated tab panel. */
  panel: ReactNode;
  disabled?: boolean;
};

type TabsSelection<Value extends string> =
  | { value: NoInfer<Value>; defaultValue?: never }
  | { value?: undefined; defaultValue?: NoInfer<Value> };

export type TabsProps<Value extends string = string> = Omit<
  ComponentPropsWithRef<"div">,
  "children" | "dir"
> &
  TabsSelection<Value> & {
    /** Accessible name for the tab list. */
    label: string;
    tabs: readonly TabsItem<Value>[];
    orientation?: TabsOrientation;
    size?: TabsSize;
    dir?: "ltr" | "rtl";
    onValueChange?: (value: NoInfer<Value>) => void;
  };

type TabsTriggerProps<Value extends string> = {
  item: TabsItem<Value>;
  order: number;
  id: string;
  panelId: string;
  selected: boolean;
  onSelect(value: Value): void;
};

function TabsTrigger<Value extends string>({
  item,
  order,
  id,
  panelId,
  selected,
  onSelect,
}: TabsTriggerProps<Value>): ReactElement {
  const focusProps = useRovingFocusItem<HTMLButtonElement>({
    id: item.value,
    order,
    disabled: item.disabled,
  });

  return (
    <button
      {...focusProps}
      type="button"
      id={id}
      role="tab"
      aria-controls={panelId}
      aria-selected={selected}
      disabled={item.disabled}
      data-slot="tab"
      onClick={() => {
        if (!item.disabled) onSelect(item.value);
      }}
    >
      {item.label}
    </button>
  );
}

export function Tabs<Value extends string = string>({
  label,
  tabs,
  value,
  defaultValue,
  orientation = "horizontal",
  size = "md",
  dir,
  id,
  onBlurCapture,
  onValueChange,
  ...rootProps
}: TabsProps<Value>): ReactElement {
  if (!label.trim()) throw new TypeError("Tabs requires a non-empty accessible label");

  const seenValues = new Set<string>();
  for (const tab of tabs) {
    if (!tab.value.trim()) throw new TypeError("Tabs values must be non-empty");
    if (seenValues.has(tab.value)) throw new TypeError(`Tabs values must be unique: ${tab.value}`);
    if (!tab.label.trim()) throw new TypeError("Tabs labels must be non-empty");
    seenValues.add(tab.value);
  }

  const generatedId = useId();
  const rootId = id ?? generatedId;
  const enabledTabs = tabs.filter((tab) => !tab.disabled);
  const [internalValue, setInternalValue] = useState<Value | undefined>(() => {
    const requested =
      defaultValue === undefined
        ? undefined
        : enabledTabs.find((tab) => tab.value === defaultValue);
    return requested?.value ?? enabledTabs[0]?.value;
  });
  const [focusedValue, setFocusedValue] = useState<Value | undefined>();
  const requestedValue = value === undefined ? internalValue : value;
  const selectedTab = enabledTabs.find((tab) => tab.value === requestedValue) ?? enabledTabs[0];
  const selectedValue = selectedTab?.value;

  function selectTab(nextValue: Value): void {
    const nextTab = enabledTabs.find((tab) => tab.value === nextValue);
    if (!nextTab) return;
    setFocusedValue(nextValue);
    if (nextValue === selectedValue) return;
    if (value === undefined) setInternalValue(nextValue);
    onValueChange?.(nextValue);
  }

  function handleBlurCapture(event: FocusEvent<HTMLDivElement>): void {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocusedValue(undefined);
    }
  }

  const activeId = enabledTabs.some((tab) => tab.value === focusedValue)
    ? focusedValue
    : selectedValue;

  return (
    <div
      {...rootProps}
      id={id}
      dir={dir}
      data-suna-component="tabs"
      data-orientation={orientation}
      data-size={size}
      onBlurCapture={onBlurCapture}
    >
      <RovingFocusProvider
        activeId={activeId}
        onActiveIdChange={(nextId) => setFocusedValue(nextId as Value)}
        orientation={orientation}
        direction={dir ?? "ltr"}
        loop
        homeEnd
      >
        <div
          role="tablist"
          aria-label={label}
          aria-orientation={orientation}
          data-slot="tab-list"
          onBlurCapture={handleBlurCapture}
        >
          {tabs.map((tab, index) => {
            const tabId = `${rootId}-tab-${index}`;
            const panelId = `${rootId}-panel-${index}`;
            return (
              <TabsTrigger
                key={tab.value}
                item={tab}
                order={index}
                id={tabId}
                panelId={panelId}
                selected={tab.value === selectedValue}
                onSelect={selectTab}
              />
            );
          })}
        </div>
        {tabs.map((tab, index) => {
          const tabId = `${rootId}-tab-${index}`;
          const panelId = `${rootId}-panel-${index}`;
          const selected = tab.value === selectedValue;
          return (
            <div
              key={tab.value}
              id={panelId}
              role="tabpanel"
              aria-labelledby={tabId}
              hidden={!selected}
              tabIndex={0}
              data-slot="panel"
            >
              {tab.panel}
            </div>
          );
        })}
      </RovingFocusProvider>
    </div>
  );
}
