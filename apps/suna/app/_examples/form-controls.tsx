"use client";
import {
  Button,
  Checkbox,
  FileInput,
  Input,
  NumberInput,
  OTPInput,
  PasswordInput,
  Radio,
  RadioGroup,
  SearchInput,
  Select,
  Slider,
  Switch,
  Textarea,
} from "@huzstudio/suna-ui";
import { SearchIcon } from "@huzstudio/suna-icons";

export function InputExample() {
  return <Input aria-label="Contact email" type="email" placeholder="team@example.com" />;
}

export function TextareaExample() {
  return <Textarea rows={3} aria-label="Note" placeholder="Add a note…" />;
}

export function SelectExample() {
  return (
    <Select
      aria-label="View"
      options={[
        { label: "Monthly", value: "month" },
        { label: "Yearly", value: "year" },
      ]}
    />
  );
}

export function CheckboxExample() {
  return <Checkbox label="Email me a receipt" defaultChecked />;
}

export function RadioExample() {
  return (
    <>
      <Radio name="mode" value="light" label="Light" defaultChecked />
      <Radio name="mode" value="dark" label="Dark" />
    </>
  );
}

export function RadioGroupExample() {
  return (
    <RadioGroup
      name="frequency"
      legend="Frequency"
      defaultValue="daily"
      options={[
        { label: "Daily", value: "daily" },
        { label: "Weekly", value: "weekly" },
      ]}
    />
  );
}

export function SwitchExample() {
  return <Switch label="Notifications" defaultChecked />;
}

export function SliderExample() {
  return <Slider aria-label="Volume" min={0} max={100} step={5} defaultValue={60} />;
}

export function NumberInputExample() {
  return <NumberInput aria-label="Seats" min={1} step={1} defaultValue={3} />;
}

export function PasswordInputExample() {
  return (
    <PasswordInput
      aria-label="Password"
      placeholder="Password"
      autoComplete="new-password"
      showPasswordLabel="Show password"
      hidePasswordLabel="Hide password"
    />
  );
}

export function SearchInputExample() {
  return (
    <SearchInput
      searchIcon={<SearchIcon />}
      aria-label="Search components"
      clearLabel="Clear search"
      defaultValue="Button"
    />
  );
}

export function OTPInputExample() {
  return <OTPInput length={6} aria-label="Verification code" />;
}

export function FileInputExample() {
  return <FileInput aria-label="Choose an image" accept="image/*" />;
}
