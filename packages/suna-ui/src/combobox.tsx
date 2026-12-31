"use client";
import { useSunaMessages } from "./locale.js";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CompositionEvent,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type ReactElement,
  type Ref,
} from "react";
import { Input, type InputProps, type InputSize } from "./input.js";
import {
  CollectionProvider,
  useCollectionItem,
  useCollectionItems,
} from "./primitives/collection/index.js";
import { DismissableLayer } from "./primitives/dismissable-layer/index.js";
import { Portal } from "./primitives/portal/index.js";
import { usePositioner } from "./primitives/positioner/index.js";

export type ComboboxSize = Extract<InputSize, "sm" | "md" | "lg">;

export interface ComboboxOption<Value extends string = string> {
  readonly value: Value;
  readonly label: string;
  readonly disabled?: boolean;
  readonly textValue?: string;
  readonly description?: string;
}

type NativeInputProps = Omit<
  InputProps,
  | "children"
  | "dangerouslySetInnerHTML"
  | "defaultValue"
  | "required"
  | "role"
  | "size"
  | "type"
  | "value"
  | "aria-activedescendant"
  | "aria-autocomplete"
  | "aria-controls"
  | "aria-expanded"
  | "aria-haspopup"
  | "aria-invalid"
>;

export type ComboboxProps<Value extends string = string> = NativeInputProps & {
  options: readonly ComboboxOption<Value>[];
  inlineResults?: boolean;
  size?: ComboboxSize;
  value?: NoInfer<Value> | "";
  defaultValue?: NoInfer<Value> | "";
  onValueChange?: (value: NoInfer<Value> | "") => void;
  inputValue?: string;
  defaultInputValue?: string;
  onInputValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  name?: string;
  invalid?: boolean;
  clearable?: boolean;
  clearLabel?: string;
  emptyMessage?: string;
  loading?: boolean;
  loadingMessage?: string;
  resultsMessage?: (count: number) => string;
  dir?: "ltr" | "rtl";
};

interface RegisteredOptionProps<Value extends string> {
  readonly option: ComboboxOption<Value>;
  readonly id: string;
  readonly order: number;
  readonly selected: boolean;
  readonly active: boolean;
  readonly onSelect: (value: Value) => void;
  readonly onActive: (value: Value) => void;
}

function optionId(listboxId: string, value: string): string {
  return `${listboxId}-option-${encodeURIComponent(value)}`;
}

function setRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

function RegisteredOption<Value extends string>({
  option,
  id,
  order,
  selected,
  active,
  onSelect,
  onActive,
}: RegisteredOptionProps<Value>): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const textValue = option.textValue ?? option.label;

  useCollectionItem({
    id,
    disabled: option.disabled ?? false,
    textValue,
    ref,
    order,
  });

  return (
    <div
      ref={ref}
      id={id}
      className="suna-combobox__option"
      role="option"
      aria-selected={selected}
      aria-disabled={option.disabled || undefined}
      data-active={active || undefined}
      data-selected={selected || undefined}
      data-disabled={option.disabled || undefined}
      onMouseDown={(event) => event.preventDefault()}
      onMouseEnter={() => {
        if (!option.disabled) onActive(option.value);
      }}
      onClick={() => {
        if (!option.disabled) onSelect(option.value);
      }}
    >
      <span className="suna-combobox__option-label">{option.label}</span>
      {option.description ? (
        <span className="suna-combobox__option-description">{option.description}</span>
      ) : null}
    </div>
  );
}

function ComboboxContent<Value extends string>(props: ComboboxProps<Value>): ReactElement {
  const { messages, language } = useSunaMessages();
  const {
    options,
    inlineResults = false,
    size = "md",
    value,
    defaultValue,
    onValueChange,
    inputValue,
    defaultInputValue,
    onInputValueChange,
    open,
    defaultOpen = false,
    onOpenChange,
    name,
    invalid,
    clearable = false,
    clearLabel = messages.clearLabel,
    emptyMessage = messages.emptyMessage,
    loading = false,
    loadingMessage = messages.loadingMessage,
    resultsMessage = messages.resultsMessage,
    dir = "ltr",
    id,
    disabled,
    className,
    autoComplete,
    onChange,
    onFocus,
    onBlur,
    onKeyDown,
    onCompositionStart,
    onCompositionEnd,
    ref: forwardedRef,
    ...inputProps
  } = props;
  const generatedId = useId();
  const inputId = id ?? `suna-combobox-${generatedId}`;
  const listboxId = `${inputId}-listbox`;
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [popup, setPopup] = useState<HTMLDivElement | null>(null);
  const [container, setContainer] = useState<HTMLDialogElement | null>(null);
  const popupRef = useMemo(() => ({ current: popup }), [popup]);
  const composingRef = useRef(false);
  const [isComposing, setIsComposing] = useState(false);
  const [isEditing, setIsEditing] = useState(
    inputValue !== undefined || defaultInputValue !== undefined,
  );
  const [portalReady, setPortalReady] = useState(false);
  const [anchorWidth, setAnchorWidth] = useState<number | null>(null);
  const [activeValue, setActiveValue] = useState<Value | "">("");

  const valueIsControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<Value | "">(defaultValue ?? "");
  const selectedValue = valueIsControlled ? value : uncontrolledValue;
  const selectedOption = options.find((option) => option.value === selectedValue);

  const inputIsControlled = inputValue !== undefined;
  const [uncontrolledInputValue, setUncontrolledInputValue] = useState(
    () => defaultInputValue ?? selectedOption?.label ?? "",
  );
  const displayedInputValue = inputIsControlled
    ? inputValue
    : isEditing
      ? uncontrolledInputValue
      : (selectedOption?.label ?? "");

  const openIsControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const requestedOpen = openIsControlled ? open : uncontrolledOpen;
  const popupOpen = requestedOpen && portalReady && !disabled;

  const collectionItems = useCollectionItems();
  const normalizedQuery =
    isEditing && !isComposing ? displayedInputValue.trim().toLocaleLowerCase(language) : "";
  const [filteredOptions, optionOrders] = useMemo(() => {
    const matching = options
      .map((option, order) => ({ option, order }))
      .filter(({ option }) => {
        if (loading) return false;
        if (!normalizedQuery) return true;
        const text = (option.textValue ?? option.label).toLocaleLowerCase(language);
        return text.includes(normalizedQuery);
      });
    return [matching.map(({ option }) => option), matching.map(({ order }) => order)] as const;
  }, [options, loading, normalizedQuery, language]);

  const optionIds = useMemo(
    () =>
      new Map(
        filteredOptions.map((option) => [option.value, optionId(listboxId, option.value)] as const),
      ),
    [filteredOptions, listboxId],
  );
  const activeOption =
    filteredOptions.find((option) => option.value === activeValue && !option.disabled) ??
    filteredOptions.find((option) => !option.disabled) ??
    null;
  const activeOptionId = activeOption ? optionIds.get(activeOption.value) : undefined;

  const position = usePositioner({
    anchorRef: inputRef,
    floatingRef: popupRef,
    enabled: !inlineResults && popupOpen && popup !== null,
    placement: "bottom-start",
    direction: dir,
    collisionPadding: 8,
  });
  const positioned = popupOpen && (inlineResults || position !== null);
  const popupStyle: CSSProperties & { "--suna-combobox-available-height"?: string } = {
    left: position?.x ?? 0,
    top: position?.y ?? 0,
    width: anchorWidth === null ? undefined : `${anchorWidth}px`,
    "--suna-combobox-available-height": position ? `${position.availableHeight}px` : undefined,
    visibility: positioned ? "visible" : "hidden",
  };

  useEffect(() => {
    setContainer(inputRef.current?.closest("dialog") ?? null);
    setPortalReady(true);
  }, []);

  useEffect(() => {
    const input = inputRef.current;
    if (inlineResults || !popupOpen || !input) return;

    const updateWidth = () => setAnchorWidth(input.getBoundingClientRect().width);
    updateWidth();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateWidth);
    observer.observe(input);
    return () => observer.disconnect();
  }, [inlineResults, popupOpen]);

  function changeOpen(nextOpen: boolean): void {
    if (!openIsControlled) setUncontrolledOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  function changeInputValue(nextValue: string): void {
    if (!inputIsControlled) setUncontrolledInputValue(nextValue);
    onInputValueChange?.(nextValue);
  }

  function changeSelectedValue(nextValue: Value | ""): void {
    if (!valueIsControlled) setUncontrolledValue(nextValue);
    onValueChange?.(nextValue);
  }

  function selectOption(nextValue: Value): void {
    const option = options.find((candidate) => candidate.value === nextValue);
    if (!option || option.disabled) return;
    changeSelectedValue(option.value);
    changeInputValue(option.label);
    setIsEditing(false);
    setActiveValue(option.value);
    changeOpen(false);
    inputRef.current?.focus();
  }

  function closeAndRestoreSelection(): void {
    changeOpen(false);
    setIsEditing(false);
    changeInputValue(selectedOption?.label ?? "");
    setActiveValue(selectedValue);
  }

  function moveActive(direction: -1 | 1): void {
    const enabled = filteredOptions.filter((option) => !option.disabled);
    if (enabled.length === 0) {
      setActiveValue("");
      return;
    }

    const registeredIds = new Set(collectionItems.map((item) => item.id));
    const ordered = enabled
      .map((option, index) => ({ option, index, id: optionIds.get(option.value) }))
      .filter(({ id }) => id !== undefined && (registeredIds.size === 0 || registeredIds.has(id)));
    const list = ordered.length > 0 ? ordered : enabled.map((option, index) => ({ option, index }));
    const currentIndex = list.findIndex(({ option }) => option.value === activeValue);
    const nextIndex =
      currentIndex < 0
        ? direction === 1
          ? 0
          : list.length - 1
        : Math.max(0, Math.min(list.length - 1, currentIndex + direction));
    setActiveValue(list[nextIndex]?.option.value ?? "");
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    changeInputValue(event.currentTarget.value);
    setIsEditing(true);
    setActiveValue("");
    changeOpen(true);
    onChange?.(event);
  }

  function handleCompositionStart(event: CompositionEvent<HTMLInputElement>): void {
    onCompositionStart?.(event);
    composingRef.current = true;
    setIsComposing(true);
  }

  function handleCompositionEnd(event: CompositionEvent<HTMLInputElement>): void {
    onCompositionEnd?.(event);
    composingRef.current = false;
    setIsComposing(false);
    changeInputValue(event.currentTarget.value);
    setIsEditing(true);
    setActiveValue("");
    changeOpen(true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    onKeyDown?.(event);
    if (event.defaultPrevented || composingRef.current || event.nativeEvent.isComposing) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!requestedOpen) {
        changeOpen(true);
        setActiveValue(selectedValue);
      } else {
        moveActive(1);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!requestedOpen) {
        changeOpen(true);
        setActiveValue(selectedValue);
      } else {
        moveActive(-1);
      }
      return;
    }

    if (requestedOpen && event.key === "Home") {
      event.preventDefault();
      const first = filteredOptions.find((option) => !option.disabled);
      setActiveValue(first?.value ?? "");
      return;
    }

    if (requestedOpen && event.key === "End") {
      event.preventDefault();
      const last = [...filteredOptions].reverse().find((option) => !option.disabled);
      setActiveValue(last?.value ?? "");
      return;
    }

    if (requestedOpen && event.key === "Enter" && activeOption) {
      event.preventDefault();
      selectOption(activeOption.value);
      return;
    }

    if (requestedOpen && event.key === "Escape") {
      event.preventDefault();
      closeAndRestoreSelection();
    }
  }

  function handleFocus(event: FocusEvent<HTMLInputElement>): void {
    onFocus?.(event);
    if (!disabled) {
      changeOpen(true);
      setActiveValue(selectedValue);
    }
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>): void {
    onBlur?.(event);
  }

  const resultAnnouncement = loading
    ? loadingMessage
    : filteredOptions.length === 0
      ? emptyMessage
      : resultsMessage(filteredOptions.length);

  const joinedRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    setRef(forwardedRef, node);
  };

  const results = popupOpen ? (
    <DismissableLayer
      enabled={positioned}
      branches={[root]}
      onPointerDownOutside={closeAndRestoreSelection}
      onFocusOutside={closeAndRestoreSelection}
      onEscapeKeyDown={(event) => {
        event.preventDefault();
        closeAndRestoreSelection();
      }}
    >
      <div
        ref={setPopup}
        id={listboxId}
        className="suna-combobox__listbox"
        data-positioned={positioned && !inlineResults ? "" : undefined}
        data-size={size}
        role="listbox"
        aria-busy={loading || undefined}
        style={inlineResults ? undefined : popupStyle}
      >
        {filteredOptions.map((option, index) => (
          <RegisteredOption
            key={option.value}
            option={option}
            id={optionIds.get(option.value) ?? optionId(listboxId, option.value)}
            order={optionOrders[index] ?? index}
            selected={option.value === selectedValue}
            active={option.value === activeOption?.value}
            onSelect={selectOption}
            onActive={setActiveValue}
          />
        ))}
      </div>
    </DismissableLayer>
  ) : null;
  return (
    <div
      ref={setRoot}
      className={className ? `suna-combobox ${className}` : "suna-combobox"}
      data-suna-component="combobox"
      data-size={size}
      data-clearable={clearable || undefined}
      dir={dir}
    >
      <Input
        {...inputProps}
        ref={joinedRef}
        id={inputId}
        className="suna-combobox__input"
        type="text"
        size={size}
        dir={dir}
        disabled={disabled}
        autoComplete={autoComplete ?? "off"}
        value={displayedInputValue}
        role="combobox"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-expanded={positioned}
        aria-controls={positioned ? listboxId : undefined}
        aria-activedescendant={positioned ? activeOptionId : undefined}
        aria-invalid={invalid || undefined}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
      />
      {clearable && selectedValue !== "" && !disabled ? (
        <button
          className="suna-combobox__clear"
          type="button"
          aria-label={clearLabel}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            changeSelectedValue("");
            changeInputValue("");
            setIsEditing(true);
            setActiveValue("");
            changeOpen(false);
            inputRef.current?.focus();
          }}
        >
          <span aria-hidden="true">×</span>
        </button>
      ) : null}
      {name ? <input type="hidden" name={name} value={selectedValue} disabled={disabled} /> : null}
      <div className="suna-combobox__status" role="status" aria-live="polite" aria-atomic="true">
        {positioned ? resultAnnouncement : ""}
      </div>
      {inlineResults ? results : <Portal container={container}>{results}</Portal>}
    </div>
  );
}

export function Combobox<Value extends string = string>(props: ComboboxProps<Value>): ReactElement {
  const { options } = props;
  const seenValues = new Set<string>();
  for (const option of options) {
    if (option.value.length === 0) {
      throw new Error("Combobox option values must be non-empty strings.");
    }
    if (seenValues.has(option.value)) {
      throw new Error(`Combobox option values must be unique: ${option.value}`);
    }
    seenValues.add(option.value);
  }

  return (
    <CollectionProvider>
      <ComboboxContent {...props} />
    </CollectionProvider>
  );
}
