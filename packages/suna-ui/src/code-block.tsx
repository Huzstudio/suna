"use client";
import { useSunaMessages } from "./locale.js";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { Code } from "./code.js";

export interface CodeBlockProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "dangerouslySetInnerHTML"
> {
  /** Plain source text. It is rendered as text and is never parsed as HTML. */
  code: string;
  filename?: string;
  language?: string;
  /** Optional caller-supplied controls, such as a separate CopyButton. */
  actions?: ReactNode;
  /** Accessible name for the keyboard-scrollable code region. */
  accessibleName?: string;
}

/** Renders source text in a bounded, keyboard-scrollable code surface. */
export function CodeBlock({
  code,
  filename,
  language,
  actions,
  accessibleName,
  ...nativeProps
}: CodeBlockProps) {
  const hasHeader = filename !== undefined || language !== undefined || actions != null;
  const { messages } = useSunaMessages();
  const regionName =
    accessibleName ?? (filename ? `${messages.codeExample}: ${filename}` : messages.codeExample);

  return (
    <div {...nativeProps} data-suna-component="code-block">
      {hasHeader && (
        <div data-slot="header">
          <div data-slot="metadata">
            {filename !== undefined && <span data-slot="filename">{filename}</span>}
            {language !== undefined && <span data-slot="language">{language}</span>}
          </div>
          {actions != null && <div data-slot="actions">{actions}</div>}
        </div>
      )}
      <pre role="group" tabIndex={0} aria-label={regionName} data-slot="content">
        <Code size="md">{code}</Code>
      </pre>
    </div>
  );
}
