interface Lock {
  count: number;
  restore(): void;
}

const locks = new WeakMap<Document, Lock>();

/** Acquire once per open modal, releasing only that instance's claim on cleanup. */
export function acquireScrollLock(owner: Document): () => void {
  let lock = locks.get(owner);
  if (!lock) {
    const root = owner.documentElement;
    const view = owner.defaultView;
    const style = root.style;
    const clientWidth = root.clientWidth;
    const gap = view && clientWidth ? Math.max(0, view.innerWidth - clientWidth) : 0;
    const computed = gap > 0 ? view?.getComputedStyle(root) : undefined;
    const compensate = gap > 0 && !computed?.scrollbarGutter?.includes("stable");
    const keys = ["overflow-x", "overflow-y"];
    if (compensate) keys.push("padding-inline-end");
    const previous = keys.map((key) => ({
      key,
      value: style.getPropertyValue(key),
      priority: style.getPropertyPriority(key),
    }));
    const padding = Number.parseFloat(computed?.paddingInlineEnd ?? "0") || 0;
    style.setProperty("overflow-x", "hidden", "important");
    style.setProperty("overflow-y", "hidden", "important");
    if (compensate)
      style.setProperty("padding-inline-end", String(padding + gap) + "px", "important");
    lock = {
      count: 0,
      restore() {
        for (const { key, value, priority } of previous) {
          if (value) style.setProperty(key, value, priority);
          else style.removeProperty(key);
        }
      },
    };
    locks.set(owner, lock);
  }
  const claim = lock;
  claim.count++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--claim.count === 0) {
      locks.delete(owner);
      claim.restore();
    }
  };
}
