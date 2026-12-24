import type { ComponentPropsWithRef, ReactNode } from "react";
import { List, ListItem } from "./list.js";

export type TimelineStatus = "neutral" | "current" | "success" | "warning" | "error";

export interface TimelineItem {
  /** Stable unique event key. */
  id: string;
  title: ReactNode;
  timestamp?: string;
  /** Machine-readable timestamp, such as an ISO-8601 value. */
  dateTime?: string;
  description?: ReactNode;
  status?: TimelineStatus;
  statusLabel?: string;
  /** Decorative marker. The timeline rail and marker are hidden from assistive technology. */
  marker?: ReactNode;
}

export interface TimelineProps extends Omit<ComponentPropsWithRef<"div">, "children"> {
  items: readonly TimelineItem[];
  /** Optional visible heading and default accessible name for the ordered list. */
  label?: string;
}

const statusLabels: Readonly<Record<Exclude<TimelineStatus, "neutral">, string>> = {
  current: "Current",
  success: "Completed",
  warning: "Warning",
  error: "Error",
};

export function Timeline({ items, label, "aria-label": ariaLabel, ...nativeProps }: TimelineProps) {
  return (
    <div {...nativeProps} data-suna-component="timeline">
      {label && <div data-slot="heading">{label}</div>}
      <List as="ol" aria-label={ariaLabel ?? label}>
        {items.map((item) => {
          const status = item.status ?? "neutral";
          const statusLabel =
            item.statusLabel ?? (status === "neutral" ? undefined : statusLabels[status]);
          const marker = item.marker ?? <span data-slot="dot" />;

          return (
            <ListItem
              key={item.id}
              id={item.id}
              data-status={status}
              description={item.description}
              leadingMarker={marker}
            >
              {item.timestamp && (
                <time dateTime={item.dateTime} data-slot="timestamp">
                  {item.timestamp}
                </time>
              )}
              <span data-slot="title">{item.title}</span>
              {statusLabel && <span data-slot="status">{statusLabel}</span>}
            </ListItem>
          );
        })}
      </List>
    </div>
  );
}
