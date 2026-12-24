import { readFileSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Article } from "../../article";
import { Snippet } from "../../controls";
import catalog from "../../catalog.json";
import * as examples from "../../examples";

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
const source = readFileSync(join(process.cwd(), "app/examples.tsx"), "utf8");
function example(name: string) {
  const key = (name + "Example") as keyof typeof examples;
  const Preview = examples[key];
  const fn = source.split("export function " + key + "()")[1]?.split("\n}")[0];
  if (!fn || !Preview) throw new Error("Missing example for " + name);
  const imports = ["react", "@huzstudio/suna-ui", "@huzstudio/suna-icons"]
    .map((pkg) => {
      const names = source
        .split('} from "' + pkg + '"')[0]
        .split("import {")
        .at(-1)!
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
        <Preview />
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
  const sections: [string, ReactNode][] = [
    [id === "button" ? "Variants" : "Example", example(c.name)],
  ];
  if (id === "button")
    sections.push(["Sizes", example("ButtonSizes")], ["States", example("ButtonStates")]);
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
