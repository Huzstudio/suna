// A branch missed in one process must not hide a hit in another.
// Resolve the narrowest V8 block separately for each script execution.
export function wasExecuted(sessions, start) {
  return sessions.some((ranges) => {
    let inner;
    for (const range of ranges) {
      if (range.startOffset > start || range.endOffset <= start) continue;
      if (!inner || range.endOffset - range.startOffset < inner.endOffset - inner.startOffset)
        inner = range;
    }
    return Boolean(inner?.count);
  });
}
