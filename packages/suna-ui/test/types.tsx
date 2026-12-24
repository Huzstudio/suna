import { createRef } from "react";
import { Button, IconButton, Separator, Text, type ButtonProps } from "@huzstudio/suna-ui";
import { Button as Granular, type ButtonProps as GranularProps } from "@huzstudio/suna-ui/button";
import { Separator as GranularSeparator } from "@huzstudio/suna-ui/separator";
import { Text as GranularText } from "@huzstudio/suna-ui/text";

const ref = createRef<HTMLButtonElement>();
const props: ButtonProps = {
  type: "submit",
  name: "action",
  value: "save",
  form: "editor",
  formNoValidate: true,
  ref,
  onClick: (event) => {
    event.currentTarget.focus();
  },
};
const granularProps: GranularProps = props;
export const root = <Button {...props} />;
export const granular = <Granular {...granularProps} />;
export const wrongRef = (
  // @ts-expect-error Button only accepts button refs.
  <Button ref={createRef<HTMLDivElement>()} />
);
export const wrongType = (
  // @ts-expect-error A native button cannot use a link's submit type.
  <Button type="navigate" />
);
export const namedIcon = <IconButton icon={<svg />} aria-label="Settings" />;
// @ts-expect-error IconButton requires an accessible naming attribute.
export const unnamedIcon = <IconButton icon={<svg />} />;
// @ts-expect-error Dist paths are private.
export { Button as DeepButton } from "@huzstudio/suna-ui/dist/button.js";

export const defaultTextRef = <Text ref={createRef<HTMLSpanElement>()}>Text</Text>;
export const headingTextRef = (
  <Text as="h1" ref={createRef<HTMLHeadingElement>()} size="heading-h1" title="Title">
    Heading
  </Text>
);
export const paragraphText = (
  <GranularText as="p" ref={createRef<HTMLParagraphElement>()} wrap="pretty" align="start" />
);
export const codeText = <Text size="code-md" family="mono" weight="medium" />;
export const separatorRef = (
  <Separator ref={createRef<HTMLDivElement>()} orientation="vertical" variant="subtle" />
);
export const granularSeparator = <GranularSeparator decorative={false} />;
// @ts-expect-error Text refs follow the selected native element.
export const wrongTextRef = <Text as="h1" ref={createRef<SVGSVGElement>()} />;
// @ts-expect-error A paragraph ref must match the selected native element.
export const wrongParagraphRef = <Text as="p" ref={createRef<SVGSVGElement>()} />;
// @ts-expect-error Text size names are token backed.
export const invalidTextSize = <Text size="giant" />;
// @ts-expect-error Text weights are token backed.
export const invalidTextWeight = <Text weight="book" />;
// @ts-expect-error Text colors are semantic tokens.
export const invalidTextColor = <Text color="payment-succeeded" />;
// @ts-expect-error Text alignment is logical and constrained.
export const invalidTextAlign = <Text align="left" />;
// @ts-expect-error Text wrapping is constrained.
export const invalidTextWrap = <Text wrap="anywhere" />;
// @ts-expect-error A semantic element must be from the constrained native set.
export const invalidTextElement = <Text as="button" />;
// @ts-expect-error Single-line truncation excludes line clamping.
export const conflictingTextClamp = <Text truncate lineClamp={2} />;
// @ts-expect-error Multi-line clamping excludes nowrap.
export const conflictingClampWrap = <Text lineClamp={2} wrap="nowrap" />;
// @ts-expect-error Separator only accepts a div ref.
export const wrongSeparatorRef = <Separator ref={createRef<SVGSVGElement>()} />;
// @ts-expect-error Separator owns its semantic role.
export const conflictingSeparatorRole = <Separator role="button" />;
// @ts-expect-error Separator cannot be focusable.
export const focusableSeparator = <Separator tabIndex={0} />;
// @ts-expect-error Decorative and semantic hidden states are component owned.
export const conflictingSeparatorHidden = <Separator aria-hidden={false} />;
