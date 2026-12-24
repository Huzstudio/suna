"use client";

import { useState, type MouseEventHandler } from "react";
import { Button, type ButtonProps, type ButtonSize } from "./button.js";
import { createToggleClickHandler } from "./internal/interaction.js";

export type ToggleSize = Exclude<ButtonSize, "xl">;

type ToggleState =
  | { pressed: boolean; defaultPressed?: never }
  | { pressed?: never; defaultPressed?: boolean };

export type ToggleProps = Omit<
  ButtonProps,
  "aria-busy" | "aria-disabled" | "aria-pressed" | "loading" | "role" | "size" | "type" | "variant"
> &
  ToggleState & {
    /** Control size. @defaultValue "md" */
    size?: ToggleSize;
    /** Receives the next pressed value after an uncancelled click. */
    onPressedChange?: (pressed: boolean) => void;
  };

/** Use the same accessible label in both pressed states. */
export function Toggle({
  pressed,
  defaultPressed = false,
  onPressedChange,
  onClick,
  size = "md",
  disabled,
  ...props
}: ToggleProps) {
  const [uncontrolledPressed, setUncontrolledPressed] = useState(defaultPressed);
  const isPressed = pressed ?? uncontrolledPressed;

  const handleClick: MouseEventHandler<HTMLButtonElement> = createToggleClickHandler(
    isPressed,
    pressed,
    setUncontrolledPressed,
    onClick,
    onPressedChange,
  );

  return (
    <Button
      {...props}
      type="button"
      role={undefined}
      size={size}
      variant="secondary"
      disabled={disabled}
      loading={false}
      aria-busy={undefined}
      aria-disabled={undefined}
      aria-pressed={isPressed}
      onClick={handleClick}
      data-suna-toggle=""
    />
  );
}
