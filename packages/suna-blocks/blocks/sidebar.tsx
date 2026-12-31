"use client";
import { useState } from "react";
import { Avatar } from "@huzstudio/suna-ui";
import { LayersIcon, PeopleIcon, GridIcon } from "@huzstudio/suna-icons";
import "./blocks.css";
const pages = [
  { label: "Projects", icon: GridIcon, items: ["Mobile app", "Website", "Brand identity"] },
  { label: "Library", icon: LayersIcon, items: ["Colors", "Icons"] },
  { label: "Members", icon: PeopleIcon, items: ["Alex Morgan", "Jamie Lee", "Sam Taylor"] },
];
export default function Sidebar() {
  const [active, setActive] = useState(0);
  const page = pages[active];
  return (
    <section className="sb">
      <div className="sb-panel sb-split">
        <nav aria-label="Workspace" className="sb-nav">
          <span className="sb-line">
            <Avatar alt="Coast" />
            Coast Studio
          </span>
          {pages.map(({ label, icon: Icon }, i) => (
            <button key={label} aria-pressed={active === i} onClick={() => setActive(i)}>
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
        <div className="sb-panel">
          <h2>{page.label}</h2>
          {page.items.map((text) => (
            <div key={text} className="sb-item">
              {text}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
