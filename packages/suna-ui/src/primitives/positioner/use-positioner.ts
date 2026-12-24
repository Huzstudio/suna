"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type Ref,
  type RefCallback,
  type RefObject,
} from "react";
import {
  calculatePosition,
  type PositionerDirection,
  type PositionerGeometry,
  type PositionerPlacement,
  type PositionerRect,
} from "./positioner.js";

function forwardRefValue(ref: Ref<HTMLElement> | undefined, node: HTMLElement | null) {
  if (typeof ref === "function") return ref(node);
  if (ref) ref.current = node;
}

/** Capture the committed trigger, including its inherited writing direction. */
export function useOverlayAnchor(forwarded: Ref<HTMLElement> | undefined): {
  anchor: HTMLElement | null;
  ref: RefCallback<HTMLElement>;
} {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const ref = useCallback(
    (node: HTMLElement | null) => {
      setAnchor(node);
      const cleanup = forwardRefValue(forwarded, node);
      if (cleanup)
        return () => {
          setAnchor(null);
          cleanup();
        };
    },
    [forwarded],
  );
  return { anchor, ref };
}

export function useAnchoredPosition(
  anchor: HTMLElement | null,
  options: Omit<UsePositionerOptions, "anchorRef">,
) {
  const anchorRef = useMemo(() => ({ current: anchor }), [anchor]);
  const direction =
    options.direction ??
    (anchor && anchor.ownerDocument.defaultView?.getComputedStyle(anchor).direction === "rtl"
      ? "rtl"
      : "ltr");
  const geometry = usePositioner({ ...options, anchorRef, direction });
  return { geometry, direction };
}

export interface UsePositionerOptions {
  anchorRef: RefObject<Element | null>;
  floatingRef: RefObject<HTMLElement | null>;
  enabled?: boolean;
  placement?: PositionerPlacement;
  direction?: PositionerDirection;
  offset?: number;
  alignmentOffset?: number;
  collisionPadding?: number;
  collisionBoundary?: Element | readonly Element[];
  arrowRef?: RefObject<HTMLElement | null>;
  trackAnimationFrame?: boolean;
}

function rectOf(element: Element): PositionerRect {
  const rect = element.getBoundingClientRect();
  return {
    top: rect.top,
    right: rect.right,
    bottom: rect.bottom,
    left: rect.left,
    width: rect.width,
    height: rect.height,
  };
}

function viewportRect(view: Window): PositionerRect {
  const right = view.innerWidth;
  const bottom = view.innerHeight;
  return { top: 0, right, bottom, left: 0, width: right, height: bottom };
}

function boundaryElements(boundary?: Element | readonly Element[]): readonly Element[] {
  if (boundary == null) return [];
  return Array.isArray(boundary) ? (boundary as readonly Element[]) : [boundary as Element];
}

function collisionRect(view: Window, boundaries: readonly Element[]): PositionerRect {
  const viewport = viewportRect(view);
  let left = viewport.left;
  let top = viewport.top;
  let right = viewport.right;
  let bottom = viewport.bottom;

  for (const element of boundaries) {
    const rect = rectOf(element);
    left = Math.max(left, rect.left);
    top = Math.max(top, rect.top);
    right = Math.min(right, rect.right);
    bottom = Math.min(bottom, rect.bottom);
  }

  right = Math.max(left, right);
  bottom = Math.max(top, bottom);
  return { left, top, right, bottom, width: right - left, height: bottom - top };
}

function isSameGeometry(previous: PositionerGeometry | null, next: PositionerGeometry): boolean {
  return (
    previous !== null &&
    previous.x === next.x &&
    previous.y === next.y &&
    previous.side === next.side &&
    previous.placement === next.placement &&
    previous.availableWidth === next.availableWidth &&
    previous.availableHeight === next.availableHeight &&
    previous.arrowX === next.arrowX &&
    previous.arrowY === next.arrowY
  );
}

/** Returns client-only fixed-position geometry while enabled and mounted. */
export function usePositioner({
  anchorRef,
  floatingRef,
  enabled = true,
  placement = "bottom",
  direction = "ltr",
  offset = 0,
  alignmentOffset = 0,
  collisionPadding = 0,
  collisionBoundary,
  arrowRef,
  trackAnimationFrame = false,
}: UsePositionerOptions): PositionerGeometry | null {
  const [geometry, setGeometry] = useState<PositionerGeometry | null>(null);
  if (!enabled && geometry !== null) setGeometry(null);

  useEffect(() => {
    if (!enabled) return;

    const anchor = anchorRef.current;
    const floating = floatingRef.current;
    const view = floating?.ownerDocument.defaultView;
    if (!anchor || !floating || !view) {
      setGeometry(null);
      return;
    }

    const viewport = view.visualViewport;
    const boundaries = boundaryElements(collisionBoundary);
    let scheduledFrame: number | undefined;

    const update = () => {
      const currentAnchor = anchorRef.current;
      const currentFloating = floatingRef.current;
      if (!currentAnchor || !currentFloating) {
        setGeometry(null);
        return;
      }

      const arrow = arrowRef?.current;
      const arrowRect = arrow ? rectOf(arrow) : undefined;
      const next = calculatePosition({
        anchor: rectOf(currentAnchor),
        floating: rectOf(currentFloating),
        boundary: collisionRect(view, boundaries),
        placement,
        direction,
        offset,
        alignmentOffset,
        collisionPadding,
        ...(arrowRect ? { arrow: { width: arrowRect.width, height: arrowRect.height } } : {}),
      });
      setGeometry((previous) => (isSameGeometry(previous, next) ? previous : next));
    };

    const scheduleUpdate = () => {
      if (scheduledFrame !== undefined) return;
      scheduledFrame = view.requestAnimationFrame(() => {
        scheduledFrame = undefined;
        update();
        if (trackAnimationFrame) scheduleUpdate();
      });
    };

    scheduleUpdate();
    view.addEventListener("resize", scheduleUpdate);
    view.addEventListener("scroll", scheduleUpdate, true);
    viewport?.addEventListener("resize", scheduleUpdate);
    viewport?.addEventListener("scroll", scheduleUpdate);

    // The constructor belongs to the observed document's browser realm.
    const Observer = (view as Window & Pick<typeof globalThis, "ResizeObserver">).ResizeObserver;
    const observer = Observer ? new Observer(scheduleUpdate) : undefined;
    observer?.observe(anchor);
    observer?.observe(floating);
    if (arrowRef?.current) observer?.observe(arrowRef.current);
    for (const boundary of boundaries) observer?.observe(boundary);

    return () => {
      view.removeEventListener("resize", scheduleUpdate);
      view.removeEventListener("scroll", scheduleUpdate, true);
      viewport?.removeEventListener("resize", scheduleUpdate);
      viewport?.removeEventListener("scroll", scheduleUpdate);
      observer?.disconnect();
      if (scheduledFrame !== undefined) view.cancelAnimationFrame(scheduledFrame);
    };
  }, [
    anchorRef,
    floatingRef,
    enabled,
    placement,
    direction,
    offset,
    alignmentOffset,
    collisionPadding,
    collisionBoundary,
    arrowRef,
    trackAnimationFrame,
  ]);

  return enabled ? geometry : null;
}
