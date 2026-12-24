"use client";

import { type ReactNode } from "react";
import { Drawer } from "./drawer.js";

export interface SidebarItem {
  id: string;
  label: string;
  href: string;
  icon: ReactNode;
  current?: boolean;
}
export interface SidebarGroup {
  id: string;
  title?: string;
  items: readonly SidebarItem[];
}
export interface SidebarProps {
  label: string;
  groups: readonly SidebarGroup[];
  collapsed?: boolean;
  dir?: "rtl" | "ltr";
  /** Opt into the shell-controlled mobile drawer. */
  mobile?: { open: boolean; onOpenChange: (open: boolean) => void; closeLabel: string };
}

export function Sidebar({ label, groups, collapsed = false, dir, mobile }: SidebarProps) {
  const compact = !mobile && collapsed;
  const navigation = (
    <nav
      data-suna-component="sidebar"
      data-mode={mobile ? "mobile" : compact ? "collapsed" : "expanded"}
      dir={dir}
      aria-label={label}
    >
      {groups.map((group) => (
        <div key={group.id} role="group" aria-label={group.title}>
          {group.title && !compact && <strong>{group.title}</strong>}
          <ul>
            {group.items.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={item.current ? "page" : undefined}
                  aria-label={item.label}
                  title={compact ? item.label : undefined}
                >
                  <span aria-hidden="true">{item.icon}</span>
                  {!compact && <span>{item.label}</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
  return mobile ? (
    <Drawer {...mobile} dir={dir} title={label}>
      {navigation}
    </Drawer>
  ) : (
    navigation
  );
}
