"use client";

/* eslint-disable @next/next/no-img-element -- the package accepts consumer URLs without requiring Next.js image configuration. */
import { useState, type ComponentPropsWithRef, type ReactNode } from "react";

export type AvatarSize = "sm" | "md" | "lg" | "xl";
export type AvatarShape = "circle" | "square";
export type AvatarStatus = "neutral" | "success" | "warning" | "error";

export interface AvatarProps extends Omit<ComponentPropsWithRef<"span">, "children"> {
  /** Name announced to assistive technology and shown when no fallback is supplied. */
  alt: string;
  src?: string;
  initials?: string;
  fallback?: ReactNode;
  size?: AvatarSize;
  shape?: AvatarShape;
  status?: {
    label: string;
    tone?: AvatarStatus;
    icon?: ReactNode;
  };
}

export function Avatar({
  alt,
  src,
  initials,
  fallback,
  size = "md",
  shape = "circle",
  status,
  ...props
}: AvatarProps) {
  const [failedSource, setFailedSource] = useState<string>();
  const fallbackContent = fallback ?? initials ?? alt;

  return (
    <span {...props} data-suna-component="avatar" data-size={size} data-shape={shape}>
      {src && src !== failedSource ? (
        <img src={src} alt={alt} data-slot="image" onError={() => setFailedSource(src)} />
      ) : (
        <span aria-label={alt} role="img" data-slot="fallback">
          <span aria-hidden="true">{fallbackContent}</span>
        </span>
      )}
      {status && (
        <>
          <span
            aria-hidden="true"
            data-slot="status"
            data-tone={status.tone ?? "neutral"}
            data-has-icon={status.icon != null || undefined}
          >
            {status.icon}
          </span>
          <span data-slot="status-label">{status.label}</span>
        </>
      )}
    </span>
  );
}
