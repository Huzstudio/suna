"use client";

import {
  type ElementType,
  useEffect,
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

export interface HoverCardProps {
  readonly trigger: ReactElement;
  readonly children: ReactNode;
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
  readonly onPointerDown?: PointerEventHandler<HTMLElement>;
  readonly onFocus?: FocusEventHandler<HTMLElement>;
  readonly onBlur?: FocusEventHandler<HTMLElement>;
  readonly "aria-haspopup"?: string;
  readonly "aria-expanded"?: boolean;
  readonly "aria-controls"?: string;
};

interface HoverCardContentProps {
  readonly anchor: HTMLElement | null;
  readonly panelRef: { current: HTMLDivElement | null };
  readonly id: string;
  readonly placement: PositionerPlacement;
  readonly direction?: PositionerDirection;
  readonly children: ReactNode;
  readonly onDismiss: () => void;
}

function HoverCardContent({
  anchor,
  panelRef,
  id,
  placement,
  direction,
  children,
  onDismiss,
}: HoverCardContentProps) {
  const { geometry, direction: resolvedDirection } = useAnchoredPosition(anchor, {
    floatingRef: panelRef,
    placement,
    direction,
    collisionPadding: 8,
  });

  function isWithinOverlay(target: EventTarget | null) {
    return target instanceof Node && Boolean(panelRef.current?.contains(target));
  }

  function isWithinTrigger(target: EventTarget | null) {
    return target instanceof Node && Boolean(anchor?.contains(target));
  }

  return (
    <DismissableLayer
      branches={[anchor]}
      onPointerDownOutside={onDismiss}
      onFocusOutside={onDismiss}
      onEscapeKeyDown={(event) => {
        event.preventDefault();
        onDismiss();
      }}
    >
      <div
        ref={panelRef}
        id={id}
        data-suna-component="hover-card"
        data-side={geometry?.side}
        data-placement={geometry?.placement ?? placement}
        dir={resolvedDirection}
        onPointerLeave={(event) => {
          if (!isWithinOverlay(event.relatedTarget) && !isWithinTrigger(event.relatedTarget)) {
            onDismiss();
          }
        }}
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

/** A non-modal preview surface that stays open while pointer or focus is within its trigger or panel. */
export function HoverCard({
  trigger,
  children,
  placement = "bottom",
  direction,
  open,
  defaultOpen = false,
  onOpenChange,
  container,
}: HoverCardProps) {
  const id = useId();

  const panelRef = useRef<HTMLDivElement>(null);
  const closeFrameRef = useRef<number | null>(null);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const isOpen = open ?? uncontrolledOpen;

  function requestOpen(nextOpen: boolean) {
    if (nextOpen === isOpen) return;
    if (!isControlled) setUncontrolledOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  useEffect(
    () => () => {
      if (closeFrameRef.current !== null) window.cancelAnimationFrame(closeFrameRef.current);
    },
    [],
  );

  const triggerElement = trigger as ReactElement<TriggerProps>;
  const { anchor, ref } = useOverlayAnchor(triggerElement.props.ref);
  const Trigger = triggerElement.type as ElementType;
  const attributes: TriggerProps = {
    ref,
    "aria-haspopup": "dialog",
    "aria-expanded": isOpen,
    "aria-controls": id,
    onPointerEnter: (event) => {
      triggerElement.props.onPointerEnter?.(event);
      if (!event.defaultPrevented && event.pointerType !== "touch") {
        if (closeFrameRef.current !== null) window.cancelAnimationFrame(closeFrameRef.current);
        closeFrameRef.current = null;
        requestOpen(true);
      }
    },
    onPointerLeave: (event) => {
      triggerElement.props.onPointerLeave?.(event);
      if (
        !event.defaultPrevented &&
        event.pointerType !== "touch" &&
        event.relatedTarget instanceof Node &&
        panelRef.current?.contains(event.relatedTarget)
      ) {
        return;
      }
      if (!event.defaultPrevented && event.pointerType !== "touch") {
        if (closeFrameRef.current !== null) window.cancelAnimationFrame(closeFrameRef.current);
        const pointerX = event.clientX;
        const pointerY = event.clientY;
        closeFrameRef.current = window.requestAnimationFrame(() => {
          closeFrameRef.current = null;
          const target = document.elementFromPoint(pointerX, pointerY);
          const withinPanel = target instanceof Node && Boolean(panelRef.current?.contains(target));
          const withinTrigger = target instanceof Node && Boolean(anchor?.contains(target));
          if (!withinPanel && !withinTrigger) requestOpen(false);
        });
      }
    },
    onPointerDown: (event) => {
      triggerElement.props.onPointerDown?.(event);
      if (!event.defaultPrevented && event.pointerType === "touch") requestOpen(!isOpen);
    },
    onFocus: (event) => {
      triggerElement.props.onFocus?.(event);
      if (!event.defaultPrevented) requestOpen(true);
    },
    onBlur: (event) => {
      triggerElement.props.onBlur?.(event);
      if (
        !event.defaultPrevented &&
        !(event.relatedTarget instanceof Node && panelRef.current?.contains(event.relatedTarget))
      ) {
        requestOpen(false);
      }
    },
  };

  return (
    <>
      <Trigger {...triggerElement.props} {...attributes} key={triggerElement.key} />
      {isOpen && anchor && (
        <Portal container={container}>
          <HoverCardContent
            anchor={anchor}
            panelRef={panelRef}
            id={id}
            placement={placement}
            direction={direction}
            onDismiss={() => requestOpen(false)}
          >
            {children}
          </HoverCardContent>
        </Portal>
      )}
    </>
  );
}
