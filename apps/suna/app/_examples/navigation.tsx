"use client";
import { useSyncExternalStore } from "react";
import {
  Breadcrumb,
  NavigationMenu,
  Pagination,
  SegmentedControl,
  Sidebar,
  Stepper,
  Tabs,
} from "@huzstudio/suna-ui";
import { SettingsIcon, StarIcon } from "@huzstudio/suna-icons";

export function TabsExample() {
  return (
    <Tabs
      label="Workspace"
      tabs={[
        { value: "team", label: "Team", panel: "Five members" },
        { value: "projects", label: "Projects", panel: "Two projects" },
      ]}
    />
  );
}

export function BreadcrumbExample() {
  return (
    <Breadcrumb
      label="Location"
      items={[{ label: "Components", href: "/components" }, { label: "Breadcrumb" }]}
    />
  );
}

export function PaginationExample() {
  const page = useSyncExternalStore(
    (notify) => {
      window.addEventListener("popstate", notify);
      return () => window.removeEventListener("popstate", notify);
    },
    () => {
      const n = Number(new URLSearchParams(window.location.search).get("page"));
      return Number.isInteger(n) && n >= 1 && n <= 5 ? n : 1;
    },
    () => 1,
  );
  return (
    <Pagination
      label="Pages"
      currentPage={page}
      pageCount={5}
      getPageHref={(n) => "?page=" + n}
      getPageLabel={(n) => "Page " + n}
      previousLabel="Previous"
      nextLabel="Next"
    />
  );
}

export function SidebarExample() {
  return (
    <Sidebar
      label="Docs"
      groups={[
        {
          id: "docs",
          items: [
            { id: "home", label: "Overview", href: "/", icon: <StarIcon /> },
            { id: "ui", label: "Components", href: "/components", icon: <SettingsIcon /> },
          ],
        },
      ]}
    />
  );
}

export function NavigationMenuExample() {
  return (
    <NavigationMenu
      label="Documentation"
      items={[
        { id: "start", label: "Overview", href: "/" },
        { id: "kit", label: "Components", href: "/components" },
      ]}
    />
  );
}

export function StepperExample() {
  return (
    <Stepper
      steps={[
        { id: "a", title: "Details" },
        { id: "b", title: "Review" },
      ]}
      currentStepId="b"
      statusLabels={{ completed: "Completed", current: "Current", upcoming: "Upcoming" }}
    />
  );
}

export function SegmentedControlExample() {
  return (
    <SegmentedControl
      name="period"
      legend="Period"
      defaultValue="week"
      options={[
        { value: "week", label: "Week" },
        { value: "month", label: "Month" },
      ]}
    />
  );
}
