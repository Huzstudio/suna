"use client";
import { useState } from "react";
import {
  Accordion,
  AccordionItem,
  Button,
  Calendar,
  Combobox,
  Command,
  DataTable,
  DatePicker,
  DateRangePicker,
  Select,
} from "@huzstudio/suna-ui";

export function AccordionExample() {
  return (
    <Accordion headingLevel={3}>
      <AccordionItem value="plan" label="What is included?">
        Five seats and shared reports.
      </AccordionItem>
      <AccordionItem value="billing" label="When am I billed?">
        On the first of each month.
      </AccordionItem>
    </Accordion>
  );
}

export function ComboboxExample() {
  return (
    <Combobox
      aria-label="City"
      placeholder="Find a city"
      options={[
        { value: "ist", label: "Istanbul" },
        { value: "lon", label: "London" },
        { value: "lis", label: "Lisbon" },
      ]}
    />
  );
}

export function CommandExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open commands</Button>
      <Command
        open={open}
        onOpenChange={setOpen}
        title="Commands"
        searchLabel="Search commands"
        items={[
          { label: "View components", value: "/components" },
          { label: "View foundations", value: "/foundations" },
        ]}
        onValueChange={(value) => window.location.assign(value)}
      />
    </>
  );
}

export function CalendarExample() {
  return <Calendar locale="en-GB" defaultMonth="2026-12" defaultValue="2026-12-24" />;
}

export function DatePickerExample() {
  return (
    <DatePicker
      locale="en-GB"
      label="Due date"
      openLabel="Choose date"
      invalidLabel="Invalid date"
      defaultValue="2026-12-24"
    />
  );
}

export function DateRangePickerExample() {
  return (
    <DateRangePicker
      locale="en-GB"
      startLabel="Start"
      endLabel="End"
      openLabel="Choose dates"
      incompleteLabel="Select both dates"
      invalidLabel="Invalid range"
    />
  );
}

export function DataTableExample() {
  return (
    <DataTable
      caption="Plans"
      scrollLabel="Available plans"
      data={[
        { name: "Team", seats: 5 },
        { name: "Studio", seats: 10 },
      ]}
      getRowId={(row) => row.name}
      columns={[
        { id: "name", header: "Plan", cell: (row) => row.name },
        { id: "seats", header: "Seats", cell: (row) => row.seats },
      ]}
    />
  );
}
