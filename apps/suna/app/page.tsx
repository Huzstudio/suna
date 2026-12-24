import Link from "next/link";
import { Article } from "./article";
import { FirstButton } from "./controls";
import { guides } from "./navigation";

export default function Page() {
  return (
    <Article
      group="Getting Started"
      title="Introduction"
      summary="A unified design system for building consistent, accessible, and scalable digital experiences."
      sections={[
        [
          "What is Suna?",
          <>
            <p>
              Suna is the design system by Payhuz, bringing design tokens, themes, icons, and
              reusable UI components together in one cohesive ecosystem.
            </p>
            <p>
              Start with a familiar control, try it with your keyboard, and copy the example into
              your project. The same components power the previews and the interfaces you build.
            </p>
          </>,
        ],
        [
          "Explore the ecosystem",
          <>
            <p>
              Explore the <Link href="/foundations">foundations</Link> to see how colors,
              typography, and spacing work together. Browse{" "}
              <Link href="/components">all 90 components</Link> or start with a{" "}
              <Link href="/components/button">Button</Link>.
            </p>
            <FirstButton />
          </>,
        ],
        [
          "Getting Started",
          <p>
            Follow the <Link href="/installation">installation guide</Link> to prepare the
            workspace. Then use <Link href="/quick-start">Quick Start</Link> to build a form with a
            labeled field and a submit button.
          </p>,
        ],
      ]}
      next={guides[1]}
    />
  );
}
