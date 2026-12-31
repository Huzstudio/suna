// Both galleries derive installation instructions from the displayed source.
export function blockSetup(source: string) {
  const packages = new Set(["tokens", "themes"]);
  for (const match of source.matchAll(/from ["']@huzstudio\/suna-([a-z-]+)["']/g)) {
    packages.add(match[1]);
  }
  const install = "npm install " + [...packages].map((name) => "@huzstudio/suna-" + name).join(" ");
  const styles = [
    "tokens/tokens.css",
    "themes/theme.css",
    ...["ui", "charts"].filter((name) => packages.has(name)).map((name) => name + "/styles.css"),
  ]
    .map((path) => 'import "@huzstudio/suna-' + path + '";')
    .join("\n");
  return { install, styles };
}
