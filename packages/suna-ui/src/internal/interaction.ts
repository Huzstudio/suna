import type { ChangeEvent, KeyboardEvent, MouseEventHandler, Ref } from "react";

interface AccordionToggleOptions {
  controlledValue: string | null | undefined;
  expandedValue: string | null;
  itemValue: string;
  onValueChange?: (value: string | null) => void;
  setInternalValue: (value: string | null) => void;
}

interface CheckboxInputRef {
  current: HTMLInputElement | null;
}

const accordionRootSelector = '[data-suna-component="accordion"]';

export function applyAccordionToggle({
  controlledValue,
  expandedValue,
  itemValue,
  onValueChange,
  setInternalValue,
}: AccordionToggleOptions): void {
  const nextValue = expandedValue === itemValue ? null : itemValue;
  if (controlledValue === undefined) setInternalValue(nextValue);
  onValueChange?.(nextValue);
}

export function createAccordionToggleHandler(options: Omit<AccordionToggleOptions, "itemValue">) {
  return (itemValue: string) => applyAccordionToggle({ ...options, itemValue });
}

export function createAccordionPanelFocusEffect(
  panelRef: { current: HTMLDivElement | null },
  expanded: boolean,
  triggerId: string,
) {
  return () => {
    const panel = panelRef.current;
    if (!expanded && panel?.contains(panel.ownerDocument.activeElement)) {
      panel.ownerDocument.getElementById(triggerId)?.focus();
    }
  };
}

export function createAccordionTriggerHandler(toggle: (value: string) => void, value: string) {
  return (event: { defaultPrevented: boolean }) => {
    if (!event.defaultPrevented) toggle(value);
  };
}

export function moveTriggerFocus(event: KeyboardEvent<HTMLButtonElement>) {
  const { currentTarget, key } = event;
  if (
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.nativeEvent.isComposing ||
    (key !== "ArrowDown" && key !== "ArrowUp" && key !== "Home" && key !== "End")
  ) {
    return;
  }

  const root = currentTarget.closest(accordionRootSelector);
  if (!root) return;

  const triggers = Array.from(
    root.querySelectorAll<HTMLButtonElement>('button[data-slot="accordion-trigger"]:enabled'),
  ).filter((trigger) => trigger.closest(accordionRootSelector) === root);
  const current = triggers.indexOf(currentTarget);
  if (current === -1) return;

  let next: number;
  switch (key) {
    case "Home":
      next = 0;
      break;
    case "End":
      next = triggers.length - 1;
      break;
    case "ArrowDown":
      next = (current + 1) % triggers.length;
      break;
    case "ArrowUp":
      next = (current + triggers.length - 1) % triggers.length;
      break;
  }
  event.preventDefault();
  triggers[next].focus();
}

export function attachCheckboxInput(
  input: HTMLInputElement | null,
  ref: Ref<HTMLInputElement> | undefined,
  inputRef: CheckboxInputRef,
): void | (() => void) {
  inputRef.current = input;
  if (typeof ref === "function") {
    const cleanup = ref(input);
    if (typeof cleanup === "function") {
      return () => {
        inputRef.current = null;
        cleanup();
      };
    }
  } else if (ref) {
    ref.current = input;
  }
}

export function syncCheckboxIndeterminate(
  input: HTMLInputElement | null,
  indeterminate: boolean,
): void {
  if (input) input.indeterminate = indeterminate;
}

export function dispatchCheckboxChange(
  event: ChangeEvent<HTMLInputElement>,
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void,
  onCheckedChange?: (checked: boolean) => void,
): void {
  const input = event.currentTarget;
  const checked = input.checked;
  onChange?.(event);
  onCheckedChange?.(checked);
  input.indeterminate = input.hasAttribute("data-indeterminate");
}

export function createCheckboxInputRef(
  ref: Ref<HTMLInputElement> | undefined,
  inputRef: CheckboxInputRef,
) {
  return (input: HTMLInputElement | null) => attachCheckboxInput(input, ref, inputRef);
}

export function createCheckboxIndeterminateEffect(
  inputRef: CheckboxInputRef,
  indeterminate: boolean,
) {
  return () => syncCheckboxIndeterminate(inputRef.current, indeterminate);
}

export function createCheckboxChangeHandler(
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void,
  onCheckedChange?: (checked: boolean) => void,
) {
  return (event: ChangeEvent<HTMLInputElement>) =>
    dispatchCheckboxChange(event, onChange, onCheckedChange);
}

export function applyToggleClick(
  isPressed: boolean,
  controlledPressed: boolean | undefined,
  event: Parameters<MouseEventHandler<HTMLButtonElement>>[0],
  setUncontrolledPressed: (pressed: boolean) => void,
  onClick?: MouseEventHandler<HTMLButtonElement>,
  onPressedChange?: (pressed: boolean) => void,
): void {
  onClick?.(event);
  if (event.defaultPrevented) return;

  const nextPressed = !isPressed;
  if (controlledPressed === undefined) setUncontrolledPressed(nextPressed);
  onPressedChange?.(nextPressed);
}

export function createToggleClickHandler(
  isPressed: boolean,
  controlledPressed: boolean | undefined,
  setUncontrolledPressed: (pressed: boolean) => void,
  onClick?: MouseEventHandler<HTMLButtonElement>,
  onPressedChange?: (pressed: boolean) => void,
) {
  return (event: Parameters<MouseEventHandler<HTMLButtonElement>>[0]) =>
    applyToggleClick(
      isPressed,
      controlledPressed,
      event,
      setUncontrolledPressed,
      onClick,
      onPressedChange,
    );
}
