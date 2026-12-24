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

function viewportRect(): PositionerRect {
  const right = window.innerWidth;
  const bottom = window.innerHeight;
  return { top: 0, right, bottom, left: 0, width: right, height: bottom };
}

function boundaryElements(boundary?: Element | readonly Element[]): readonly Element[] {
  if (boundary == null) return [];
  return Array.isArray(boundary) ? (boundary as readonly Element[]) : [boundary as Element];
}

function collisionRect(boundary?: Element | readonly Element[]): PositionerRect {
  const viewport = viewportRect();
  let left = viewport.left;
  let top = viewport.top;
  let right = viewport.right;
  let bottom = viewport.bottom;

  for (const element of boundaryElements(boundary)) {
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
    if (!anchor || !floating) return;

    let scheduledFrame: number | undefined;
    let trackingFrame: number | undefined;
    let active = true;

    const update = () => {
      if (!active) return;
      const currentAnchor = anchorRef.current;
      const currentFloating = floatingRef.current;
      if (!currentAnchor || !currentFloating) {
        setGeometry(null);
        return;
      }

      const arrow = arrowRef?.current;
      const arrowRect = arrow ? rectOf(arrow) : undefined;
      setGeometry(
        calculatePosition({
          anchor: rectOf(currentAnchor),
          floating: rectOf(currentFloating),
          boundary: collisionRect(collisionBoundary),
          placement,
          direction,
          offset,
          alignmentOffset,
          collisionPadding,
          ...(arrowRect ? { arrow: { width: arrowRect.width, height: arrowRect.height } } : {}),
        }),
      );
    };

    const scheduleUpdate = () => {
      if (scheduledFrame !== undefined) return;
      scheduledFrame = window.requestAnimationFrame(() => {
        scheduledFrame = undefined;
        update();
      });
    };

    scheduleUpdate();
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("scroll", scheduleUpdate, true);
    window.visualViewport?.addEventListener("resize", scheduleUpdate);
    window.visualViewport?.addEventListener("scroll", scheduleUpdate);

    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(scheduleUpdate);
    observer?.observe(anchor);
    observer?.observe(floating);
    if (arrowRef?.current) observer?.observe(arrowRef.current);
    for (const boundary of boundaryElements(collisionBoundary)) observer?.observe(boundary);

    if (trackAnimationFrame) {
      const track = () => {
        update();
        trackingFrame = window.requestAnimationFrame(track);
      };
      trackingFrame = window.requestAnimationFrame(track);
    }

    return () => {
      active = false;
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("scroll", scheduleUpdate, true);
      window.visualViewport?.removeEventListener("resize", scheduleUpdate);
      window.visualViewport?.removeEventListener("scroll", scheduleUpdate);
      observer?.disconnect();
      if (scheduledFrame !== undefined) window.cancelAnimationFrame(scheduledFrame);
      if (trackingFrame !== undefined) window.cancelAnimationFrame(trackingFrame);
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
