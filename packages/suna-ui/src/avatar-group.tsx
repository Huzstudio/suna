import type { ReactNode } from "react";
import type { AvatarProps, AvatarShape, AvatarSize } from "./avatar.js";
import { Avatar } from "./avatar.js";

export type AvatarGroupItem = Omit<AvatarProps, "size" | "shape"> & {
  /** Stable unique item key. */
  id: string;
};

export interface AvatarGroupProps {
  items: readonly AvatarGroupItem[];
  /** Omit to display every item. Overflow is opt-in and data-driven. */
  maxVisible?: number;
  size?: AvatarSize;
  shape?: AvatarShape;
  label?: string;
  overflowContent?: (hiddenCount: number) => ReactNode;
  overflowLabel?: (hiddenCount: number) => string;
  className?: string;
  dir?: "ltr" | "rtl" | "auto";
  "aria-label"?: string;
}

export function AvatarGroup({
  items,
  maxVisible,
  size = "md",
  shape = "circle",
  label,
  overflowLabel,
  overflowContent,
  className,
  dir,
  "aria-label": ariaLabel,
}: AvatarGroupProps) {
  const limit =
    typeof maxVisible === "number" && Number.isInteger(maxVisible) && maxVisible >= 0
      ? maxVisible
      : items.length;
  const visibleItems = items.slice(0, limit);
  const hiddenCount = Math.max(0, items.length - visibleItems.length);
  const getOverflowLabel = overflowLabel ?? ((count: number) => `${count} more items`);
  const groupLabel = ariaLabel ?? label;

  return (
    <span
      dir={dir}
      className={className}
      role="group"
      aria-label={groupLabel}
      data-suna-component="avatar-group"
      data-size={size}
      data-shape={shape}
    >
      {label && <span data-slot="label">{label}</span>}
      <span data-slot="items">
        {visibleItems.map((item) => {
          const { id, ...avatarProps } = item;
          return (
            <Avatar
              key={id}
              {...avatarProps}
              id={id}
              size={size}
              shape={shape}
              data-slot="avatar"
            />
          );
        })}
        {hiddenCount > 0 && (
          <span
            role="img"
            aria-label={getOverflowLabel(hiddenCount)}
            data-slot="overflow"
            data-count={hiddenCount}
          >
            {overflowContent?.(hiddenCount) ?? `+${hiddenCount}`}
          </span>
        )}
      </span>
    </span>
  );
}
