import catalog from "./catalog.json";

export const componentCount = catalog.length;
export const guides = [
  { title: "Introduction", href: "/" },
  { title: "Installation", href: "/installation" },
  { title: "Quick Start", href: "/quick-start" },
  { title: "Architecture", href: "/architecture" },
];
export const topics = ["Colors", "Typography", "Spacing", "Radius", "Icons"];
export const foundations = topics.map((title) => ({
  title,
  href: "/foundations#" + title.toLowerCase(),
}));
export const categories = [...new Set(catalog.map((c) => c.category))];
export const groups = categories.map((category) => ({
  title: category,
  items: catalog
    .filter((c) => c.category === category)
    .map((c) => ({ title: c.name, href: "/components/" + c.id, summary: c.summary })),
}));
export const index = [
  ...guides.map((item) => ({ ...item, section: "Getting Started" })),
  ...foundations.map((item) => ({ ...item, section: "Foundations" })),
  ...groups.flatMap((group) => group.items.map((item) => ({ ...item, section: group.title }))),
].map((item) => {
  const words = item.title
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1 $2");
  const searchText = [item.title, words, item.section, "summary" in item ? item.summary : ""]
    .join(" ")
    .toLowerCase();
  return { ...item, searchText };
});
export const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
