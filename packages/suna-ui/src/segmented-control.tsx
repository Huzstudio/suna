import type { ReactElement } from "react";
import { RadioGroup } from "./radio-group.js";
import type { RadioGroupProps } from "./radio-group.js";

type WithoutOrientation<Props> = Props extends unknown ? Omit<Props, "orientation"> : never;

export type SegmentedControlProps<Value extends string = string> = WithoutOrientation<
  RadioGroupProps<Value>
>;

/** A single-select segmented control backed by native radio inputs. */
export function SegmentedControl<Value extends string = string>(
  props: SegmentedControlProps<Value>,
): ReactElement {
  return (
    <div data-suna-component="segmented-control" data-size="md">
      <RadioGroup<Value> {...props} orientation="horizontal" />
    </div>
  );
}
