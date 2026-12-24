import { readFileSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Article } from "../../article";
import { Snippet } from "../../controls";
import catalog from "../../catalog.json";
import {
  exampleCategories,
  isExampleCategory,
  type ExampleCategory,
} from "../../_examples/categories";
import { ExamplePreview } from "../../_examples/preview";

export const dynamicParams = false;
export function generateStaticParams() {
  return catalog.map(({ id }) => ({ id }));
}
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const c = catalog.find((item) => item.id === id);
  return { title: c?.name, description: c?.summary };
}

// Read only the checked-in, type-checked examples while pre-rendering static pages.
function example(name: string, category: ExampleCategory, source: string) {
  const key = name + "Example";
  const fn = source.split("export function " + key + "()")[1]?.split("\n}")[0];
  if (!fn) throw new Error("Missing example for " + name);
  const imports = [...source.matchAll(/^import \{([^}]+)\} from "([^"]+)";/gm)]
    .map(([, specifiers, pkg]) => {
      const names = specifiers
        .split(",")
        .map((n) => n.trim())
        .filter((n) => n && new RegExp("\\b" + n + "\\b").test(fn));
      return names.length ? "import { " + names.join(", ") + ' } from "' + pkg + '";' : "";
    })
    .filter(Boolean);
  const code = ['"use client";', ...imports, "", "export function " + key + "()" + fn + "\n}"].join(
    "\n",
  );
  return (
    <div className="sample">
      <div className="preview">
        <ExamplePreview category={category} name={name} />
      </div>
      <Snippet code={code} />
    </div>
  );
}
export default async function ComponentPage({ params }: Props) {
  const { id } = await params;
  const i = catalog.findIndex((item) => item.id === id);
  if (i < 0) notFound();
  const c = catalog[i],
    next = catalog[i + 1];
  const category = c.category;
  if (!isExampleCategory(category)) throw new Error("Missing example category for " + c.name);
  const source = readFileSync(
    join(process.cwd(), "app/_examples", exampleCategories[category] + ".tsx"),
    "utf8",
  );
  const sections: [string, ReactNode][] = [
    [id === "button" ? "Variants" : "Example", example(c.name, category, source)],
  ];
  if (id === "button")
    sections.push(
      ["Sizes", example("ButtonSizes", category, source)],
      ["States", example("ButtonStates", category, source)],
    );
  sections.push(
    ["Usage", <p key="usage">{c.usage}</p>],
    [
      "Imports",
      <>
        <p>With the shared theme loaded, use these entries for a standalone {c.name}.</p>
        <Snippet
          code={`import { ${c.name} } from "@huzstudio/suna-ui/${id}";\nimport "@huzstudio/suna-ui/${id}.css";`}
        />
      </>,
    ],
  );
  return (
    <Article
      title={c.name}
      group={c.category}
      summary={c.summary}
      sections={sections}
      next={
        next
          ? { title: next.name, href: "/components/" + next.id }
          : { title: "All components", href: "/components" }
      }
    />
  );
}
