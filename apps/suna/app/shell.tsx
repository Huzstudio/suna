"use client";
import { ThemeProvider, useTheme } from "@huzstudio/suna-themes/react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  LogoGithubIcon,
  SunnyIcon,
  MoonIcon,
  MenuIcon,
  CloseIcon,
  SearchIcon,
  ArrowRightIcon,
} from "@huzstudio/suna-icons";
import { guides, foundations, groups, index } from "./navigation";

function SideLinks({ path, close }: { path: string; close?: () => void }) {
  const items = path.startsWith("/components")
    ? groups
    : [
        { title: "Getting Started", items: guides },
        { title: "Foundations", items: foundations },
        { title: "Components", items: [{ title: "All components", href: "/components" }] },
      ];
  return (
    <nav aria-label="Documentation pages">
      {path.startsWith("/components") && (
        <Link
          className="all-link"
          aria-current={path === "/components" ? "page" : undefined}
          onClick={close}
          href="/components"
        >
          All components
        </Link>
      )}
      {items.map((group) => (
        <section key={group.title}>
          <h2>{group.title}</h2>
          {group.items.map((item) => (
            <Link
              prefetch={false}
              key={item.href}
              href={item.href}
              onClick={close}
              aria-current={path === item.href ? "page" : undefined}
            >
              {item.title}
            </Link>
          ))}
        </section>
      ))}
    </nav>
  );
}

function Search({ close }: { close: () => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const results = index.filter((item) =>
    [item.title, item.section, "summary" in item ? item.summary : ""]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  useEffect(() => {
    document.getElementById("match-" + active)?.scrollIntoView({ block: "nearest" });
  }, [active, query]);
  return (
    <div className="finder">
      <div className="query">
        <SearchIcon size={20} />
        <input
          aria-label="Search documentation"
          role="combobox"
          aria-expanded="true"
          aria-controls="matches"
          aria-activedescendant={results.length ? "match-" + active : undefined}
          placeholder="Search documentation…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (!results.length) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setActive(
                (active + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length,
              );
            }
            if (e.key === "Enter") {
              e.preventDefault();
              router.push(results[active].href);
              close();
            }
          }}
        />
        <button onClick={close} aria-label="Close search">
          <CloseIcon size={20} />
        </button>
      </div>
      <div id="matches" role="listbox" aria-label="Results">
        {results.map((item, i) => (
          <Link
            prefetch={false}
            key={item.href}
            role="option"
            tabIndex={-1}
            id={"match-" + i}
            aria-selected={active === i}
            href={item.href}
            onClick={close}
          >
            <span>
              {item.title}
              <small>{item.section}</small>
            </span>
            <ArrowRightIcon size={16} />
          </Link>
        ))}
      </div>
      {!results.length && <p role="status">No matching pages. Try a component name.</p>}
    </div>
  );
}

export function DocsTheme({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="suna-docs-theme">
      {children}
    </ThemeProvider>
  );
}

export function Shell() {
  const { resolvedTheme, setTheme } = useTheme();
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLDialogElement>(null);
  const side = useRef<HTMLElement>(null);
  function showSearch() {
    menu.current?.close();
    search.current?.showModal();
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        showSearch();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    const selected = side.current?.querySelector('[aria-current="page"]');
    if (selected) selected.scrollIntoView({ block: "nearest" });
    else if (side.current) side.current.scrollTop = 0;
  }, [path]);
  const nav = [
    ["Overview", "/"],
    ["Foundations", "/foundations"],
    ["Components", "/components"],
  ];
  const current = nav.find(([, href]) => href !== "/" && path.startsWith(href))?.[0] ?? "Overview";
  const searchButton = (
    <button className="search" onClick={showSearch}>
      <SearchIcon size={18} />
      Search…<kbd>⌘ K</kbd>
    </button>
  );
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="mast">
        <Link href="/" className="brand">
          <strong>Suna Design System</strong>
        </Link>
        <nav aria-label="Main">
          {nav.map(([title, href]) => (
            <Link href={href} key={title} aria-current={current === title ? "page" : undefined}>
              {title}
            </Link>
          ))}
        </nav>
        <div className="tools">
          <Link className="documentation" href="/quick-start">
            Documentation
          </Link>
          <a href="https://github.com/Huzstudio/suna" aria-label="Suna on GitHub">
            <LogoGithubIcon size={22} variant="filled" />
          </a>
          <button
            aria-label="Toggle color theme"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          >
            <SunnyIcon size={21} className="sun" />
            <MoonIcon size={19} className="moon" />
          </button>
          <button className="compact" onClick={showSearch} aria-label="Search">
            <SearchIcon size={21} />
          </button>
          <button
            className="compact"
            onClick={() => menu.current?.showModal()}
            aria-label="Open navigation"
          >
            <MenuIcon size={24} />
          </button>
        </div>
      </header>
      <aside className="rail" ref={side}>
        {searchButton}
        <SideLinks path={path} />
      </aside>
      <dialog ref={menu} className="mobile rail" aria-label="Navigation">
        <button aria-label="Close navigation" onClick={() => menu.current?.close()}>
          <CloseIcon size={22} />
        </button>
        {searchButton}
        <nav aria-label="Sections">
          {nav.map(([title, href]) => (
            <Link key={title} href={href} onClick={() => menu.current?.close()}>
              {title}
            </Link>
          ))}
        </nav>
        <SideLinks path={path} close={() => menu.current?.close()} />
      </dialog>
      <dialog
        className="palette"
        aria-label="Search documentation"
        ref={search}
        onClick={(e) => {
          if (e.target === e.currentTarget) search.current?.close();
        }}
      >
        <Search close={() => search.current?.close()} />
      </dialog>
    </>
  );
}
