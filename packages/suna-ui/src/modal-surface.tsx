"use client";

import {
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { Portal, PortalContainerContext } from "./primitives/portal/index.js";
import { DismissableLayer } from "./primitives/dismissable-layer/index.js";
import { acquireScrollLock } from "./primitives/scroll-lock/index.js";

export interface ModalProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
  dir?: "ltr" | "rtl";
  container?: Element | null;
  initialFocusRef?: RefObject<HTMLElement | null>;
}

interface SurfaceProps extends ModalProps {
  variant: "dialog" | "alert-dialog" | "drawer";
  size: string;
  side?: "start" | "end";
  onCancel?: () => void;
  actions?: (close: () => void) => ReactNode;
}

function outside(dialog: HTMLDialogElement, x: number, y: number) {
  const { top, bottom, left, right } = dialog.getBoundingClientRect();
  return x < left || x > right || y < top || y > bottom;
}

function NativeSurface({
  variant,
  size,
  side,
  title,
  description,
  children,
  footer,
  closeLabel = "Close",
  dir,
  initialFocusRef,
  onCancel,
  actions,
  close,
}: SurfaceProps & { close: () => void }) {
  const element = useRef<HTMLDialogElement>(null);
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null);
  const backdrop = useRef(false);
  const titleId = useId();
  const descriptionId = useId();
  const alert = variant === "alert-dialog";
  const hasDescription = description != null;
  useLayoutEffect(() => {
    const dialog = element.current;
    if (!dialog) return;
    // The inline server markup is visible without scripting. Upgrade this same node
    // to the top layer without reparenting its children or replacing their IDs.
    dialog.removeAttribute("open");
    dialog.showModal();
    const focused = dialog.ownerDocument.activeElement;
    if (focused?.matches('[data-slot="close"]')) {
      dialog
        .querySelector<HTMLElement>('[data-slot="header"] > h2')
        ?.focus({ preventScroll: true });
    }
    const release = acquireScrollLock(dialog.ownerDocument);
    return () => {
      try {
        if (dialog.open) dialog.close();
      } finally {
        release();
      }
    };
  }, []);
  useLayoutEffect(() => {
    const dialog = element.current;
    const focusTarget = initialFocusRef?.current;
    if (focusTarget && dialog?.contains(focusTarget)) focusTarget.focus({ preventScroll: true });
  }, [initialFocusRef]);

  function cancel() {
    onCancel?.();
    close();
  }
  return (
    <DismissableLayer>
      <dialog
        ref={element}
        open
        role={alert ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={hasDescription ? descriptionId : undefined}
        dir={dir}
        data-suna-component={variant}
        data-size={size}
        data-side={side}
        onCancel={(event) => {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          cancel();
        }}
        onClose={(event) => {
          const dialog = event.currentTarget;
          if (event.target !== dialog || dialog.open || !dialog.isConnected) return;
          // A form with method="dialog" may close the native element independently.
          // Keep a controlled dialog modal while its owner decides about the request.
          dialog.showModal();
          close();
        }}
        onPointerDown={(event) => {
          backdrop.current =
            !alert &&
            event.button === 0 &&
            event.target === event.currentTarget &&
            outside(event.currentTarget, event.clientX, event.clientY);
        }}
        onPointerCancel={() => {
          backdrop.current = false;
        }}
        onClick={(event) => {
          const dismiss =
            backdrop.current &&
            event.target === event.currentTarget &&
            outside(event.currentTarget, event.clientX, event.clientY);
          backdrop.current = false;
          if (dismiss) cancel();
        }}
      >
        <PortalContainerContext value={portalContainer}>
          <header data-slot="header">
            <h2 id={titleId} tabIndex={-1}>
              {title}
            </h2>
            {!alert && (
              <button type="button" data-slot="close" aria-label={closeLabel} onClick={cancel}>
                <span aria-hidden="true">×</span>
              </button>
            )}
          </header>
          <div data-slot="body" ref={setPortalContainer}>
            {hasDescription && (
              <div id={descriptionId} data-slot="description">
                {description}
              </div>
            )}
            {children}
          </div>
          {(actions || footer != null) && (
            <footer data-slot="footer">{actions ? actions(close) : footer}</footer>
          )}
        </PortalContainerContext>
      </dialog>
    </DismissableLayer>
  );
}

export function ModalSurface(props: SurfaceProps) {
  const [local, setLocal] = useState(props.defaultOpen ?? false);
  const nested = useContext(PortalContainerContext) !== undefined;
  if (!(props.open ?? local)) return null;
  function close() {
    if (props.open === undefined) setLocal(false);
    props.onOpenChange?.(false);
  }
  const surface = <NativeSurface {...props} close={close} />;
  // The native top layer already escapes ancestor clipping. A nested surface
  // mounts after its parent, ensuring the child owns the topmost native layer.
  return nested || props.container ? (
    <Portal container={props.container}>{surface}</Portal>
  ) : (
    surface
  );
}
