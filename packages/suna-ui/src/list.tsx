import type { ComponentPropsWithRef, ReactNode } from "react";

export type ListProps =
  | ({ as?: "ul" } & ComponentPropsWithRef<"ul">)
  | ({ as: "ol" } & ComponentPropsWithRef<"ol">);

type ListItemAction =
  | ({ as: "a"; href: string } & Omit<ComponentPropsWithRef<"a">, "children">)
  | ({ as: "button" } & Omit<ComponentPropsWithRef<"button">, "children">);

export interface ListItemProps extends ComponentPropsWithRef<"li"> {
  /** Supply a decorative, non-interactive marker. */
  leadingMarker?: ReactNode;
  description?: ReactNode;
  action?: ListItemAction;
}

export function List(props: ListProps) {
  if (props.as === "ol") {
    const { as: _as, ...nativeProps } = props;
    return <ol {...nativeProps} data-suna-component="list" />;
  }

  const { as: _as, ...nativeProps } = props;
  return <ul {...nativeProps} data-suna-component="list" />;
}

export function ListItem({
  children,
  leadingMarker,
  description,
  action,
  ...props
}: ListItemProps) {
  const row = (
    <>
      {leadingMarker != null && (
        <span aria-hidden="true" data-slot="marker">
          {leadingMarker}
        </span>
      )}
      <span data-slot="content">
        <span data-slot="label">{children}</span>
        {description != null && <span data-slot="description">{description}</span>}
      </span>
    </>
  );

  let content = <div data-slot="row">{row}</div>;
  if (action?.as === "a") {
    const { as: _as, ...linkProps } = action;
    content = (
      <a {...linkProps} data-slot="action">
        {row}
      </a>
    );
  } else if (action?.as === "button") {
    const { as: _as, type = "button", ...buttonProps } = action;
    content = (
      <button {...buttonProps} type={type} data-slot="action">
        {row}
      </button>
    );
  }

  return (
    <li {...props} data-slot="item">
      {content}
    </li>
  );
}
