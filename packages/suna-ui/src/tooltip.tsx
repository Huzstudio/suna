"use client";

import {
  cloneElement,
  useId,
  useRef,
  useState,
  type FocusEventHandler,
  type PointerEventHandler,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { DismissableLayer } from "./primitives/dismissable-layer/index.js";
import { Portal } from "./primitives/portal/index.js";
import {
  useOverlayAnchor,
  useAnchoredPosition,
  type PositionerDirection,
  type PositionerPlacement,
} from "./primitives/positioner/index.js";

export interface TooltipProps {
  readonly children: ReactElement;
  readonly content: ReactNode;
  readonly placement?: PositionerPlacement;
  readonly direction?: PositionerDirection;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly container?: Element | null;
}

type TriggerProps = {
  readonly ref?: Ref<HTMLElement>;
  readonly onPointerEnter?: PointerEventHandler<HTMLElement>;
  readonly onPointerLeave?: PointerEventHandler<HTMLElement>;
  readonly onFocus?: FocusEventHandler<HTMLElement>;
  readonly onBlur?: FocusEventHandler<HTMLElement>;
  readonly "aria-describedby"?: string;
};

function addDescriptionId(
  existing: string | undefined,
  id: string,
  enabled: boolean,
): string | undefined {
  if (!enabled) return existing;
  return [...new Set([...(existing?.split(/\s+/).filter(Boolean) ?? []), id])].join(" ");
}

interface TooltipContentProps {
  readonly anchor: HTMLElement | null;
  readonly id: string;
  readonly placement: PositionerPlacement;
  readonly direction?: PositionerDirection;
  readonly children: ReactNode;
  readonly onDismiss: () => void;
}

function TooltipContent({
  anchor,
  id,
  placement,
  direction,
  children,
  onDismiss,
}: TooltipContentProps) {
  const floatingRef = useRef<HTMLDivElement>(null);
  const { geometry, direction: resolvedDirection } = useAnchoredPosition(anchor, {
    floatingRef,
    placement,
    direction,
    offset: 8,
    collisionPadding: 8,
  });

  return (
    <DismissableLayer
      branches={[anchor]}
      onEscapeKeyDown={(event) => {
        event.preventDefault();
        onDismiss();
      }}
    >
      <div
        ref={floatingRef}
        id={id}
        data-suna-component="tooltip"
        data-side={geometry?.side}
        data-placement={geometry?.placement ?? placement}
        dir={resolvedDirection}
        role="tooltip"
        style={{
          position: "fixed",
          left: geometry?.x ?? 0,
          top: geometry?.y ?? 0,
          visibility: geometry ? "visible" : "hidden",
        }}
      >
        {children}
      </div>
    </DismissableLayer>
  );
}

/** A non-interactive text hint shown for pointer hover and keyboard focus. */
export function Tooltip({
  children,
  content,
  placement = "top",
  direction,
  open,
  defaultOpen = false,
  onOpenChange,
  container,
}: TooltipProps) {
  const id = useId();

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const isOpen = open ?? uncontrolledOpen;

  function requestOpen(nextOpen: boolean) {
    if (nextOpen === isOpen) return;
    if (!isControlled) setUncontrolledOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  const triggerElement = children as ReactElement<TriggerProps>;
  const { anchor, ref } = useOverlayAnchor(triggerElement.props.ref);
  const renderedTrigger = cloneElement(triggerElement, {
    ref,
    "aria-describedby": addDescriptionId(triggerElement.props["aria-describedby"], id, isOpen),
    onPointerEnter: (event) => {
      triggerElement.props.onPointerEnter?.(event);
      if (!event.defaultPrevented && event.pointerType !== "touch") requestOpen(true);
    },
    onPointerLeave: (event) => {
      triggerElement.props.onPointerLeave?.(event);
      if (!event.defaultPrevented && event.pointerType !== "touch") requestOpen(false);
    },
    onFocus: (event) => {
      triggerElement.props.onFocus?.(event);
      if (!event.defaultPrevented) requestOpen(true);
    },
    onBlur: (event) => {
      triggerElement.props.onBlur?.(event);
      if (!event.defaultPrevented) requestOpen(false);
    },
  });

  return (
    <>
      {renderedTrigger}
      {isOpen && anchor && (
        <Portal container={container}>
          <TooltipContent
            anchor={anchor}
            id={id}
            placement={placement}
            direction={direction}
            onDismiss={() => requestOpen(false)}
          >
            {content}
          </TooltipContent>
        </Portal>
      )}
    </>
  );
}
