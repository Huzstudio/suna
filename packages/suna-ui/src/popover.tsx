"use client";

import {
  type ElementType,
  useId,
  useRef,
  useState,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { DismissableLayer } from "./primitives/dismissable-layer/index.js";
import { FocusScope } from "./primitives/focus-scope/index.js";
import { Portal } from "./primitives/portal/index.js";
import {
  useOverlayAnchor,
  useAnchoredPosition,
  type PositionerDirection,
  type PositionerPlacement,
} from "./primitives/positioner/index.js";

export type PopoverSize = "sm" | "md" | "lg" | "xl";

export interface PopoverProps {
  readonly trigger: ReactElement;
  readonly children: ReactNode;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly "aria-label"?: string;
  readonly "aria-labelledby"?: string;
  readonly size?: PopoverSize;
  readonly placement?: PositionerPlacement;
  readonly direction?: PositionerDirection;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly container?: Element | null;
}

type TriggerProps = {
  readonly ref?: Ref<HTMLElement>;
  readonly onClick?: MouseEventHandler<HTMLElement>;
  readonly "aria-haspopup"?: string;
  readonly "aria-expanded"?: boolean;
  readonly "aria-controls"?: string;
};

interface PopoverContentProps {
  readonly anchor: HTMLElement | null;
  readonly id: string;
  readonly titleId: string;
  readonly descriptionId: string;
  readonly size: PopoverSize;
  readonly placement: PositionerPlacement;
  readonly direction?: PositionerDirection;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly ariaLabel?: string;
  readonly ariaLabelledBy?: string;
  readonly children: ReactNode;
  readonly restoreFocusRef: { current: boolean };
  readonly onDismiss: (restoreFocus?: boolean) => void;
}

function PopoverContent({
  anchor,
  id,
  titleId,
  descriptionId,
  size,
  placement,
  direction,
  title,
  description,
  ariaLabel,
  ariaLabelledBy,
  children,
  restoreFocusRef,
  onDismiss,
}: PopoverContentProps) {
  const floatingRef = useRef<HTMLDivElement>(null);
  const { geometry, direction: resolvedDirection } = useAnchoredPosition(anchor, {
    floatingRef,
    placement,
    direction,
    collisionPadding: 8,
    offset: 8,
  });

  return (
    <FocusScope
      enabled={!!geometry}
      onMountAutoFocus={(event) => {
        const activeCell = event.target.querySelector<HTMLElement>(
          '[role="grid"] [role="gridcell"][tabindex="0"]:not(:disabled):not([aria-disabled="true"])',
        );
        const firstFocusable =
          activeCell ??
          event.target.querySelector<HTMLElement>(
            'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
          );
        (firstFocusable ?? floatingRef.current ?? event.target).focus({ preventScroll: true });
      }}
      onUnmountAutoFocus={(event) => {
        // Pointer activation need not focus a button in every browser.
        if (!restoreFocusRef.current) {
          event.preventDefault();
          return;
        }
        restoreFocusRef.current = false;
        if (anchor?.isConnected && !anchor.matches(":disabled")) {
          event.preventDefault();
          anchor.focus({ preventScroll: true });
        }
      }}
    >
      <div data-suna-overlay-scope="popover">
        <DismissableLayer
          branches={[anchor]}
          onPointerDownOutside={() => onDismiss()}
          onFocusOutside={() => onDismiss()}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            onDismiss(true);
          }}
        >
          <div
            ref={floatingRef}
            id={id}
            data-suna-component="popover"
            data-size={size}
            data-side={geometry?.side}
            data-placement={geometry?.placement ?? placement}
            dir={resolvedDirection}
            role="dialog"
            aria-label={ariaLabel}
            aria-labelledby={title ? titleId : ariaLabelledBy}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            style={{
              position: "fixed",
              left: geometry?.x ?? 0,
              top: geometry?.y ?? 0,
              visibility: geometry ? "visible" : "hidden",
            }}
          >
            {title && (
              <div id={titleId} data-slot="title">
                {title}
              </div>
            )}
            {description && (
              <div id={descriptionId} data-slot="description">
                {description}
              </div>
            )}
            <div data-slot="content">{children}</div>
          </div>
        </DismissableLayer>
      </div>
    </FocusScope>
  );
}

/** An anchored, non-modal dialog surface that waits for the client Portal before rendering. */
export function Popover({
  trigger,
  children,
  title,
  description,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  size = "md",
  placement = "bottom",
  direction,
  open,
  defaultOpen = false,
  onOpenChange,
  container,
}: PopoverProps) {
  const id = useId();
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;

  const restoreFocusRef = useRef(false);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const isOpen = open ?? uncontrolledOpen;

  function requestOpen(nextOpen: boolean, restoreFocus = false) {
    if (nextOpen === isOpen) return;
    restoreFocusRef.current = !nextOpen && restoreFocus;
    if (!isControlled) setUncontrolledOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  const triggerElement = trigger as ReactElement<TriggerProps>;
  const { anchor, ref } = useOverlayAnchor(triggerElement.props.ref);
  const Trigger = triggerElement.type as ElementType;
  const attributes: TriggerProps = {
    ref,
    "aria-haspopup": "dialog",
    "aria-expanded": isOpen,
    "aria-controls": id,
    onClick: (event) => {
      triggerElement.props.onClick?.(event);
      if (!event.defaultPrevented) requestOpen(!isOpen);
    },
  };

  return (
    <>
      <Trigger {...triggerElement.props} {...attributes} key={triggerElement.key} />
      {isOpen && anchor && (
        <Portal container={container}>
          <PopoverContent
            anchor={anchor}
            id={id}
            titleId={titleId}
            descriptionId={descriptionId}
            size={size}
            placement={placement}
            direction={direction}
            title={title}
            description={description}
            ariaLabel={ariaLabel}
            ariaLabelledBy={ariaLabelledBy}
            restoreFocusRef={restoreFocusRef}
            onDismiss={(restoreFocus) => requestOpen(false, restoreFocus)}
          >
            {children}
          </PopoverContent>
        </Portal>
      )}
    </>
  );
}
