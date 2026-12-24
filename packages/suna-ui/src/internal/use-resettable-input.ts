import { useEffect, useEffectEvent, useImperativeHandle, useRef, type Ref } from "react";

export function useResettableInput(
  forwardedRef: Ref<HTMLInputElement> | undefined,
  onReset: (input: HTMLInputElement) => void,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const notifyReset = useEffectEvent(onReset);
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    forwardedRef,
    () => inputRef.current,
    [],
  );

  useEffect(() => {
    const input = inputRef.current;
    const view = input?.ownerDocument.defaultView;
    if (!input || !view) return;

    // Reset bubbles within the input's root, even when its form is elsewhere in that root.
    const root = input.getRootNode();
    let pending: number | undefined;
    const handleReset = (event: Event) => {
      if (event.target !== input.form) return;
      view.clearTimeout(pending);
      // Read the native value after dispatch. A canceled reset leaves that value alone,
      // including when it follows another reset in the same task.
      pending = view.setTimeout(() => {
        if (inputRef.current === input) notifyReset(input);
      });
    };
    root.addEventListener("reset", handleReset, true);
    return () => {
      root.removeEventListener("reset", handleReset, true);
      view.clearTimeout(pending);
    };
  }, []);

  return inputRef;
}
