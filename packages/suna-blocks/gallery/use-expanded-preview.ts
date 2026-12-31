"use client";

import { useEffect, useRef, useState } from "react";

// Keep the existing React tree mounted so expanding never resets a form or chart.
export function useExpandedPreview() {
  const container = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    const root = container.current;
    if (!root || !expanded) return;
    const siblings: HTMLElement[] = [];
    for (
      let node: HTMLElement = root;
      node.parentElement && node !== document.body;
      node = node.parentElement
    ) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true;
          siblings.push(sibling);
        }
      }
    }
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    const previous = document.activeElement;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) setExpanded(false);
    };
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("keydown", escape);
      html.style.overflow = overflow;
      for (const sibling of siblings) sibling.inert = false;
      if (previous instanceof HTMLElement && root.contains(previous))
        previous.focus({ preventScroll: true });
    };
  }, [expanded]);
  return { container, expanded, toggleExpanded: () => setExpanded((value) => !value) };
}
