"use client";
import {
  Alert,
  Banner,
  EmptyState,
  ErrorState,
  Progress,
  Result,
  Skeleton,
  Spinner,
  Toast,
} from "@huzstudio/suna-ui";
import { CheckmarkCircleIcon, InformationCircleIcon, WarningIcon } from "@huzstudio/suna-icons";

export function AlertExample() {
  return (
    <Alert leadingIcon={<InformationCircleIcon />} title="Review required">
      Check the details before continuing.
    </Alert>
  );
}

export function ToastExample() {
  return <Toast title="Saved">Your preferences have been updated.</Toast>;
}

export function ProgressExample() {
  return <Progress label="Uploading" value={65} max={100} />;
}

export function SpinnerExample() {
  return <Spinner label="Loading reports" />;
}

export function SkeletonExample() {
  return <Skeleton variant="text" />;
}

export function EmptyStateExample() {
  return <EmptyState title="No reports yet" description="Create a report to see it here." />;
}

export function ErrorStateExample() {
  return (
    <ErrorState
      icon={<WarningIcon />}
      title="Reports unavailable"
      description="Check your connection and try again."
    />
  );
}

export function BannerExample() {
  return (
    <Banner leadingIcon={<InformationCircleIcon />}>
      Scheduled maintenance starts at 21:00 UTC.
    </Banner>
  );
}

export function ResultExample() {
  return (
    <Result
      icon={<CheckmarkCircleIcon />}
      title="Invitation sent"
      summary="Your teammate can now join the workspace."
    />
  );
}
