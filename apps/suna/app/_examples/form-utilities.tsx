"use client";
import {
  Checkbox,
  Field,
  Fieldset,
  FormDescription,
  FormMessage,
  Input,
  InputGroup,
  Label,
} from "@huzstudio/suna-ui";

export function LabelExample() {
  return (
    <>
      <Label htmlFor="company">Company</Label>
      <Input id="company" />
    </>
  );
}

export function FieldExample() {
  return (
    <Field label="Display name" description="Visible to your team">
      <Input />
    </Field>
  );
}

export function FormMessageExample() {
  return <FormMessage intent="error">Enter a valid email address.</FormMessage>;
}

export function FormDescriptionExample() {
  return <FormDescription>Use your work email address.</FormDescription>;
}

export function InputGroupExample() {
  return (
    <InputGroup startAdornment="https://">
      <Input aria-label="Domain" placeholder="example.com" />
    </InputGroup>
  );
}

export function FieldsetExample() {
  return (
    <Fieldset legend="Delivery channels">
      <Checkbox label="Email" />
      <Checkbox label="SMS" />
    </Fieldset>
  );
}
