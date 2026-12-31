"use client";
import { useSunaMessages } from "./locale.js";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { Combobox, type ComboboxOption } from "./combobox.js";
import { Dialog } from "./dialog.js";

export interface CommandItem<Value extends string = string> {
  readonly value: Value;
  readonly label: string;
  readonly description?: string;
  readonly category?: string;
  readonly shortcut?: string;
  readonly keywords?: readonly string[];
  readonly disabled?: boolean;
  readonly onSelect?: () => void;
}

export interface CommandProps<Value extends string = string> {
  readonly items: readonly CommandItem<Value>[];
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly onValueChange?: (value: Value) => void;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly searchLabel?: string;
  readonly placeholder?: string;
  readonly emptyMessage?: string;
  readonly closeLabel?: string;
  readonly dir?: "ltr" | "rtl";
}

function describeItem<Value extends string>(item: CommandItem<Value>): string | undefined {
  const parts = [item.category, item.description, item.shortcut].filter((part): part is string =>
    Boolean(part),
  );
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

function searchableText<Value extends string>(item: CommandItem<Value>): string {
  return [item.label, item.category, item.description, item.shortcut, ...(item.keywords ?? [])]
    .filter((part): part is string => Boolean(part))
    .join(" ");
}

/** A modal command palette that delegates option rendering and keyboard navigation to Combobox. */
export function Command<Value extends string = string>(props: CommandProps<Value>) {
  const { messages } = useSunaMessages();
  const {
    items,
    open,
    defaultOpen = false,
    onOpenChange,
    onValueChange,
    title = messages.title,
    description,
    searchLabel = messages.searchLabel,
    placeholder = messages.placeholder,
    emptyMessage = messages.commandsEmpty,
    closeLabel = messages.closeLabel,
    dir = "ltr",
  } = props;
  const searchRef = useRef<HTMLInputElement>(null);
  const openIsControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [query, setQuery] = useState("");
  const isOpen = openIsControlled ? open : uncontrolledOpen;
  const options = useMemo<readonly ComboboxOption<Value>[]>(
    () =>
      items.map((item) => ({
        value: item.value,
        label: item.label,
        disabled: item.disabled,
        description: describeItem(item),
        textValue: searchableText(item),
      })),
    [items],
  );

  if (!isOpen && query !== "") setQuery("");

  function requestOpen(nextOpen: boolean): void {
    if (!openIsControlled) setUncontrolledOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  function selectValue(value: Value | ""): void {
    if (value === "") return;
    onValueChange?.(value);
    items.find((item) => item.value === value)?.onSelect?.();
  }

  return (
    <Dialog
      initialFocusRef={searchRef}
      open={isOpen}
      onOpenChange={requestOpen}
      title={title}
      description={description}
      closeLabel={closeLabel}
      dir={dir}
    >
      <div className="suna-command" data-suna-component="command" dir={dir}>
        <Combobox
          inlineResults
          ref={searchRef}
          className="suna-command__combobox"
          options={options}
          open={isOpen}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) requestOpen(false);
          }}
          inputValue={query}
          onInputValueChange={setQuery}
          onValueChange={selectValue}
          fullWidth
          aria-label={searchLabel}
          placeholder={placeholder}
          emptyMessage={emptyMessage}
          dir={dir}
        />
      </div>
    </Dialog>
  );
}
