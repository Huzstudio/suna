import { Suspense } from "react";
import { Harness } from "../../harness";

async function DelayedThemeContent() {
  await new Promise((resolve) => setTimeout(resolve, 750));
  return <Harness />;
}

export default function StreamingPage() {
  return (
    <Suspense fallback={<p id="streaming-fallback">Streaming fallback stays readable.</p>}>
      <DelayedThemeContent />
    </Suspense>
  );
}
