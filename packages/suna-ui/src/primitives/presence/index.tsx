"use client";

import {
  type ElementType,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type Ref,
} from "react";

export interface PresenceProps {
  /** Consumer-owned visibility state. */
  readonly present: boolean;
  /** Keeps the child mounted regardless of `present`. */
  readonly forceMount?: boolean;
  /** A single DOM-rooted element whose own finite motion controls exit retention. */
  readonly children: ReactElement;
}

function forwardRefValue(ref: Ref<HTMLElement> | undefined, node: HTMLElement | null) {
  if (typeof ref === "function") return ref(node);
  if (ref) ref.current = node;
}

type RefElementProps = { readonly ref?: Ref<HTMLElement> };

function getRunningFiniteAnimations(element: HTMLElement): Animation[] {
  return (element.getAnimations?.() ?? []).filter((animation) => {
    if (animation.playState !== "running" || animation.playbackRate === 0) return false;
    return animation.effect?.getTiming().iterations !== Number.POSITIVE_INFINITY;
  });
}

/** Retains a closing child only while its root has finite Web Animations in flight. */
export function Presence({ present, forceMount = false, children }: PresenceProps) {
  const [retained, setRetained] = useState(present || forceMount);
  const rootRef = useRef<HTMLElement | null>(null);
  const element = children as ReactElement<RefElementProps>;
  const Component = element.type as ElementType;
  const existingRef = element.props.ref;
  const ref = useCallback(
    (node: HTMLElement | null) => {
      rootRef.current = node;
      const cleanup = forwardRefValue(existingRef, node);
      if (cleanup)
        return () => {
          rootRef.current = null;
          cleanup();
        };
    },
    [existingRef],
  );

  const visible = present || forceMount;
  if (visible && !retained) setRetained(true);

  useEffect(() => {
    if (visible || !retained) return;
    const root = rootRef.current;
    const animations = root ? getRunningFiniteAnimations(root) : [];

    let active = true;
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (active) setRetained(false);
    });

    return () => {
      active = false;
    };
  }, [visible, retained]);

  return visible || retained ? <Component {...element.props} ref={ref} key={element.key} /> : null;
}
