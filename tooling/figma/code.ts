type Color = [number, number, number, number];
type Bounds = [number, number, number, number];

interface Art {
  name: string;
  b: Bounds;
  children?: Art[];
  svg?: string;
  t?: string;
  font?: [string, number, string];
  size?: number;
  line?: number;
  spacing?: number;
  color?: Color;
  decoration?: string;
  background?: Color;
  radii?: [number, number, number, number];
  opacity?: number;
  clip?: boolean;
  stroke?: { widths: number[]; colors: Array<Color | null>; dashed?: boolean };
  outline?: { width: number; offset: number; color?: Color };
  effects?: Array<{ inner: boolean; x: number; y: number; blur: number; spread: number; color: Color }>;
  flow?: { direction: string; align: string; justify: string; padding: number[]; gap: number };
}

interface Entry {
  id: string;
  name: string;
  category: string;
  description: string;
  variants: Array<[string, Art]>;
}

interface Catalog {
  version: string;
  revision: string;
  count: number;
  catalog: Entry[];
  colorTokens: Array<[string, Color | string]>;
  icons: Array<[string, string[]]>;
}

const marker = "suna-library-v1";
const relaunch = { "15545a2f-c97a-48d4-a56f-e4f811a9c841": "Suna UI Library" };
const weightNames: Record<number, string[]> = {
  100: ["Thin"], 200: ["Extra Light", "ExtraLight"], 300: ["Light"],
  400: ["Regular", "Normal", "Book"], 500: ["Medium"], 600: ["Semi Bold", "SemiBold", "Semibold"],
  700: ["Bold"], 800: ["Extra Bold", "ExtraBold"], 900: ["Black", "Heavy"],
};

let running = false;
let fonts: FontName[] = [];
const fontCache = new Map<string, FontName>();
const substitutions = new Set<string>();

function reportStatus(text: string, done = 0, total = 0, finished = false): void {
  figma.ui.postMessage({ type: "status", text, done, total, finished });
}

function paint(color: Color): SolidPaint {
  const [r, g, b, a] = color;
  return { type: "SOLID", color: { r: r / 255, g: g / 255, b: b / 255 }, opacity: a / 255 };
}

const dimension = (value: number) => Math.max(0.01, value);

async function loadFont(font: NonNullable<Art["font"]>): Promise<FontName> {
  const [family, weight, posture] = font;
  const key = font.join("|");
  const cached = fontCache.get(key);
  if (cached) return cached;
  const names = weightNames[Math.max(100, Math.min(900, Math.round(weight / 100) * 100))] || ["Regular"];
  const preferred = posture === "italic"
    ? names.reduce<string[]>((styles, name) => styles.concat(name === "Regular" ? ["Italic", "Regular Italic"] : [name + " Italic", name + "Italic"]), [])
    : names;
  const alternatives = [family, /code|mono/i.test(family) ? "Roboto Mono" : "Inter", "Inter"];
  for (const candidate of Array.from(new Set(alternatives))) {
    for (const style of [...preferred, "Regular"]) {
      const found = fonts.find((item) => item.family === candidate && item.style.toLowerCase() === style.toLowerCase());
      if (!found) continue;
      try {
        await figma.loadFontAsync(found);
      } catch {
        continue;
      }
      if (candidate !== family || !preferred.some((name) => name.toLowerCase() === found.style.toLowerCase())) {
        substitutions.add(`${family} → ${found.family}`);
      }
      fontCache.set(key, found);
      return found;
    }
  }
  throw new Error(`Figma yazı tipi yüklenemedi (${family}).`);
}

function frame(parent: ChildrenMixin, name: string): FrameNode {
  const node = figma.createFrame();
  parent.appendChild(node);
  node.name = name;
  node.fills = [];
  node.clipsContent = false;
  return node;
}

function place(node: SceneNode, bounds: Bounds, origin: Bounds): void {
  node.x = bounds[0] - origin[0];
  node.y = bounds[1] - origin[1];
}

function decorate(node: FrameNode, art: Art): void {
  node.fills = art.background ? [paint(art.background)] : [];
  node.opacity = art.opacity ?? 1;
  node.clipsContent = art.clip ?? false;
  if (art.radii) {
    [node.topLeftRadius, node.topRightRadius, node.bottomRightRadius, node.bottomLeftRadius] = art.radii;
  }
  if (art.stroke) {
    const color = art.stroke.colors.find((value, index) => value && art.stroke!.widths[index] > 0);
    if (color) {
      node.strokes = [paint(color)];
      node.strokeAlign = "INSIDE";
      if (art.stroke.dashed) node.dashPattern = [3, 2];
      [node.strokeTopWeight, node.strokeRightWeight, node.strokeBottomWeight, node.strokeLeftWeight] = art.stroke.widths;
    }
  }
  if (art.effects?.length) node.effects = art.effects.map((effect) => {
    const fill = paint(effect.color);
    return {
      type: effect.inner ? "INNER_SHADOW" : "DROP_SHADOW",
      color: { ...fill.color, a: fill.opacity ?? 1 },
      offset: { x: effect.x, y: effect.y },
      radius: effect.blur, spread: effect.spread, visible: true, blendMode: "NORMAL",
    };
  });
}

function outline(parent: ChildrenMixin, art: Art, origin: Bounds): void {
  if (!art.outline?.color) return;
  const { offset, width } = art.outline;
  const ring = figma.createRectangle();
  parent.appendChild(ring);
  ring.name = "Focus ring";
  ring.fills = [];
  ring.strokes = [paint(art.outline.color)];
  ring.strokeWeight = width;
  ring.strokeAlign = "OUTSIDE";
  ring.resize(dimension(art.b[2] + offset * 2), dimension(art.b[3] + offset * 2));
  ring.x = art.b[0] - origin[0] - offset;
  ring.y = art.b[1] - origin[1] - offset;
  ring.cornerRadius = Math.max(0, (art.radii?.[0] ?? 0) + offset);
}

// Apply Auto Layout only when Figma resolves it to the measured browser positions.
function applyFlow(node: FrameNode, flow: NonNullable<Art["flow"]>): void {
  if (node.children.some((child) => child.name === "Focus ring")) return;
  if (!["center", "start", "flex-start", "end", "flex-end", "normal", "stretch"].includes(flow.align)) return;
  if (!["normal", "start", "flex-start", "end", "flex-end", "center", "space-between"].includes(flow.justify)) return;
  const points = node.children.map((child) => ({ child, x: child.x, y: child.y }));
  const { width, height } = node;
  const alignment = (value: string) => value === "center" ? "CENTER" : value.endsWith("end") ? "MAX" : "MIN";
  node.layoutMode = flow.direction === "row" ? "HORIZONTAL" : "VERTICAL";
  node.primaryAxisSizingMode = "FIXED";
  node.counterAxisSizingMode = "FIXED";
  node.resize(width, height);
  [node.paddingTop, node.paddingRight, node.paddingBottom, node.paddingLeft] = flow.padding;
  node.itemSpacing = flow.gap;
  node.primaryAxisAlignItems = flow.justify === "space-between" ? "SPACE_BETWEEN" : alignment(flow.justify);
  node.counterAxisAlignItems = alignment(flow.align);
  if (points.some(({ child, x, y }) => Math.abs(child.x - x) > 1 || Math.abs(child.y - y) > 1)) {
    node.layoutMode = "NONE";
    node.resize(width, height);
    for (const { child, x, y } of points) {
      child.x = x;
      child.y = y;
    }
  }
}

async function render(parent: ChildrenMixin, art: Art, origin: Bounds): Promise<SceneNode> {
  if (art.t !== undefined && art.font) {
    const face = await loadFont(art.font);
    const layer = figma.createText();
    parent.appendChild(layer);
    layer.name = art.name;
    layer.fontName = face;
    layer.fontSize = art.size || 14;
    layer.lineHeight = { unit: "PIXELS", value: art.line || 20 };
    layer.letterSpacing = { unit: "PIXELS", value: art.spacing || 0 };
    layer.fills = art.color ? [paint(art.color)] : [];
    layer.characters = art.t;
    layer.textAutoResize = "WIDTH_AND_HEIGHT";
    if (art.decoration?.includes("underline")) layer.textDecoration = "UNDERLINE";
    else if (art.decoration?.includes("line-through")) layer.textDecoration = "STRIKETHROUGH";
    place(layer, art.b, origin);
    return layer;
  }
  if (art.svg) {
    let vector: FrameNode | undefined;
    try {
      vector = figma.createNodeFromSvg(art.svg);
    } catch {
      throw new Error(`${art.name} katmanının SVG geometrisi içe aktarılamadı.`);
    }
    parent.appendChild(vector);
    vector.name = art.name;
    place(vector, art.b, origin);
    return vector;
  }
  const node = frame(parent, art.name);
  node.resize(dimension(art.b[2]), dimension(art.b[3]));
  place(node, art.b, origin);
  decorate(node, art);
  for (const child of art.children || []) await render(node, child, art.b);
  if (art.flow) applyFlow(node, art.flow);
  outline(parent, art, origin);
  return node;
}

async function label(parent: ChildrenMixin, value: string, size: number, color: Color): Promise<TextNode> {
  const font = await loadFont(["Inter", 600, "normal"]);
  const node = figma.createText();
  parent.appendChild(node);
  node.fontName = font;
  node.fontSize = size;
  node.characters = value;
  node.fills = [paint(color)];
  return node;
}

async function importColors(data: Catalog): Promise<void> {
  if (!data.colorTokens.length) return;
  const name = `Suna / Renkler / ${data.version}`;
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const existing = collections.find((collection) => collection.name === name);
  if (existing) return;
  const collection = figma.variables.createVariableCollection(name);
  try {
    const mode = collection.defaultModeId;
    const variables = new Map(data.colorTokens.map(([path]) =>
      [path, figma.variables.createVariable(path, collection, "COLOR")]));
    for (const [path, value] of data.colorTokens) {
      const variable = variables.get(path)!;
      if (typeof value === "string") {
        const target = variables.get(value);
        if (target) variable.setValueForMode(mode, figma.variables.createVariableAlias(target));
      } else {
        variable.setValueForMode(mode, { r: value[0], g: value[1], b: value[2], a: value[3] });
      }
    }
  } catch (error) {
    collection.remove();
    throw error;
  }
}

async function importIcons(parent: FrameNode, data: Catalog, top: number, palette: Color): Promise<FrameNode> {
  const grid = frame(parent, "Suna Icons");
  grid.x = 48;
  grid.y = top;
  await label(grid, "Suna Icons", 24, palette);
  const columns = 7;
  const cellWidth = 184;
  const cellHeight = 86;
  for (const [index, [name, icons]] of data.icons.entries()) {
    const cell = frame(grid, name);
    cell.x = index % columns * cellWidth;
    cell.y = 54 + Math.floor(index / columns) * cellHeight;
    cell.resize(cellWidth - 8, cellHeight - 8);
    cell.fills = [paint([255, 255, 255, 255])];
    cell.cornerRadius = 6;
    const heading = await label(cell, name, 10, palette);
    heading.x = 10;
    heading.y = 10;
    const components: ComponentNode[] = [];
    for (const [variantIndex, svg] of icons.entries()) {
      const component = figma.createComponent();
      cell.appendChild(component);
      component.name = `Style=${["Outline", "Filled", "Sharp"][variantIndex]}`;
      component.fills = [];
      component.resize(24, 24);
      component.x = 10 + variantIndex * 42;
      component.y = 34;
      const vector = figma.createNodeFromSvg(svg);
      component.appendChild(vector);
      vector.x = 0;
      vector.y = 0;
      components.push(component);
    }
    const set = figma.combineAsVariants(components, cell);
    set.name = name;
    set.description = `@huzstudio/suna-icons · ${name}`;
    set.fills = [];
    set.strokes = [];
    if (index % 16 === 0) {
      reportStatus(`Suna Icons · ${index + 1}/${data.icons.length}`, data.count + index * 3, data.count + data.icons.length * 3);
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  }
  grid.resize(columns * cellWidth, 54 + Math.ceil(data.icons.length / columns) * cellHeight);
  return grid;
}

async function createLibrary(data: Catalog): Promise<void> {
  const page = figma.currentPage;
  const existing = page.children.find((node) => node.getPluginData(marker) === data.revision);
  if (existing) {
    page.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    reportStatus("Bu sürüm geçerli sayfada zaten var.", 0, 0, true);
    return;
  }
  fonts = (await figma.listAvailableFontsAsync()).map(({ fontName }) => fontName);
  substitutions.clear();
  const library = frame(page, `Suna UI · v${data.version}`);
  const viewport = figma.viewport.center;
  library.x = viewport.x;
  library.y = viewport.y;
  library.fills = [paint([240, 242, 246, 255])];
  library.setPluginData(marker, data.revision);
  library.setRelaunchData(relaunch);
  const palette: Color = [25, 31, 42, 255];
  try {
    const title = await label(library, `Suna UI · v${data.version}`, 36, palette);
    title.x = 48;
    title.y = 40;
    const categories = Array.from(new Set(data.catalog.map((entry) => entry.category)));
    let y = 120;
    let width = 600;
    let completed = 0;
    for (const category of categories) {
      const section = frame(library, category);
      section.x = 48;
      section.y = y;
      await label(section, category, 24, palette);
      let sectionY = 54;
      let sectionWidth = 0;
      for (const entry of data.catalog.filter((item) => item.category === category)) {
        reportStatus(`${entry.name} oluşturuluyor…`, completed, data.count);
        const row = frame(section, entry.name);
        row.y = sectionY;
        const heading = await label(row, entry.name, 16, palette);
        heading.x = 12;
        heading.y = 8;
        const components: ComponentNode[] = [];
        let x = 12;
        let top = 42;
        let rowHeight = 0;
        let rowWidth = 0;
        for (const [variant, art] of entry.variants) {
          const tileWidth = Math.max(88, art.b[2] + 28);
          const tileHeight = Math.max(50, art.b[3] + 28);
          if (x > 12 && x + tileWidth > 1380) {
            top += rowHeight + 8;
            x = 12;
            rowHeight = 0;
          }
          const tile = frame(row, variant);
          tile.x = x;
          tile.y = top;
          tile.resize(tileWidth, tileHeight);
          tile.cornerRadius = 6;
          tile.fills = [paint(variant.endsWith("Theme=Dark") ? [23, 23, 23, 255] : [255, 255, 255, 255])];
          tile.locked = true;
          const component = figma.createComponent();
          row.appendChild(component);
          component.name = variant;
          component.resize(dimension(art.b[2]), dimension(art.b[3]));
          component.x = x + (tileWidth - art.b[2]) / 2;
          component.y = top + (tileHeight - art.b[3]) / 2;
          component.fills = [];
          component.clipsContent = false;
          component.description = entry.description;
          await render(component, art, art.b);
          components.push(component);
          rowHeight = Math.max(rowHeight, tileHeight);
          x += tileWidth + 8;
          rowWidth = Math.max(rowWidth, x);
          completed++;
          if (completed % 32 === 0) {
            reportStatus(`${entry.name} oluşturuluyor…`, completed, data.count);
            await new Promise<void>((resolve) => setTimeout(resolve, 0));
          }
        }
        const set = figma.combineAsVariants(components, row);
        set.name = entry.name;
        set.description = entry.description;
        set.fills = [];
        set.strokes = [];
        set.clipsContent = false;
        const height = top + rowHeight + 12;
        row.resize(Math.max(rowWidth + 4, heading.width + 24), height);
        sectionY += height + 16;
        sectionWidth = Math.max(sectionWidth, row.width);
      }
      section.resize(Math.max(300, sectionWidth), sectionY);
      y += sectionY + 32;
      width = Math.max(width, section.width + 96);
    }
    if (data.icons.length) {
      const iconGrid = await importIcons(library, data, y, palette);
      width = Math.max(width, iconGrid.width + 96);
      y += iconGrid.height + 32;
    }
    library.resize(width, y + 16);
    await importColors(data);
    page.selection = [library];
    const firstCategory = library.children.find((child) => child.type === "FRAME");
    if (firstCategory?.type === "FRAME") {
      figma.viewport.scrollAndZoomIntoView(firstCategory.children.slice(0, 2));
    }
    const fallback = substitutions.size ? ` Yazı tipi eşleşmeleri: ${[...substitutions].join(", ")}.` : "";
    const iconSummary = data.icons.length ? `, ${data.icons.length} ikon ailesi` : "";
    reportStatus(`${data.catalog.length} UI bileşeni, ${completed} görünüm${iconSummary} ve ${data.colorTokens.length} renk değişkeni hazır.${fallback}`, 0, 0, true);
  } catch (error) {
    library.remove();
    throw error;
  }
}

figma.showUI(__html__, { width: 350, height: 255, themeColors: true });
figma.root.setRelaunchData(relaunch);
figma.ui.onmessage = async (message: { type: string; data: Catalog }) => {
  if (message.type !== "create" || running) return;
  const data = message.data;
  if (!data?.catalog?.length || data.catalog.length > 150 || data.count > 3000 || !Array.isArray(data.icons) || data.icons.length > 650) {
    reportStatus("Katalog geçersiz. Eklentiyi yeniden açın.", 0, 0, true);
    return;
  }
  running = true;
  try {
    await createLibrary(data);
  } catch (error) {
    reportStatus(error instanceof Error ? error.message : String(error), 0, 0, true);
  } finally {
    running = false;
  }
};
