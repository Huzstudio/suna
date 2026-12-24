import type { ComponentPropsWithRef, ReactNode } from "react";

export type DescriptionListProps = ComponentPropsWithRef<"dl">;

export interface DescriptionListItemProps extends ComponentPropsWithRef<"div"> {
  term: ReactNode;
}

export function DescriptionList(props: DescriptionListProps) {
  return <dl {...props} data-suna-component="description-list" />;
}

export function DescriptionListItem({ term, children, ...props }: DescriptionListItemProps) {
  return (
    <div {...props} data-slot="item">
      <dt data-slot="term">{term}</dt>
      <dd data-slot="value">{children}</dd>
    </div>
  );
}
