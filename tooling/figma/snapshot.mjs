// Runs in Chromium through Playwright. Coordinates are measured before translation to Figma.
export function snapshot({ selector, includeTrigger }) {
  const number = (value) => Number.parseFloat(value) || 0;
  const round = (value) => Math.round(value * 100) / 100;
  const bounds = (rect) => [rect.x, rect.y, rect.width, rect.height].map(round);
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const colors = new Map();
  function color(value) {
    if (colors.has(value)) return colors.get(value);
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = "transparent";
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    const result = a ? [r, g, b, a] : undefined;
    colors.set(value, result);
    return result;
  }
  function effects(style) {
    return style.boxShadow.split(/,(?![^()]*\))/).flatMap((shadow) => {
      const cssColor = shadow.match(/(?:rgba?|color)\([^)]*\)/)?.[0];
      const rgba = color(cssColor || "transparent");
      if (!rgba) return [];
      const [x = 0, y = 0, blur = 0, spread = 0] =
        [...shadow.matchAll(/(-?[\d.]+)px/g)].map((entry) => Number(entry[1]));
      return [{ inner: shadow.includes("inset"), x, y, blur, spread, color: rgba }];
    });
  }
  function textLayer(text, rect, style, name = "Text") {
    if (!text || rect.width <= 0 || rect.height <= 0) return undefined;
    const size = number(style.fontSize);
    const line = number(style.lineHeight) || size * 1.2;
    const baselineCorrection = (line - rect.height) / 2;
    return {
      name, b: bounds({ x: rect.x, y: rect.y - baselineCorrection, width: rect.width, height: line }),
      t: text, font: [style.fontFamily.split(",")[0].trim().replaceAll('"', ""), Number(style.fontWeight), style.fontStyle],
      size, line: round(line), spacing: number(style.letterSpacing),
      color: color(style.color),
      decoration: style.textDecorationLine,
    };
  }
  function textChildren(node, style) {
    const value = node.textContent;
    if (!value?.trim()) return [];
    const range = document.createRange();
    const lines = [];
    let offset = 0;
    for (const sign of value) {
      const next = offset + sign.length;
      range.setStart(node, offset);
      range.setEnd(node, next);
      offset = next;
      const rect = range.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      let line = lines.at(-1);
      if (!line || Math.abs(line.rect.y - rect.y) > 1) {
        line = { text: "", rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height } };
        lines.push(line);
      }
      const right = Math.max(line.rect.x + line.rect.width, rect.right);
      line.rect.x = Math.min(line.rect.x, rect.x);
      line.rect.width = right - line.rect.x;
      line.text += sign;
    }
    return lines.map(({ text, rect }) => {
      if (style.textTransform === "uppercase") text = text.toLocaleUpperCase();
      if (style.textTransform === "lowercase") text = text.toLocaleLowerCase();
      return textLayer(text, rect, style);
    }).filter(Boolean);
  }
  function svgLayer(element, b, name) {
    const clone = element.cloneNode(true);
    const source = [element, ...element.querySelectorAll("*")];
    const target = [clone, ...clone.querySelectorAll("*")];
    const properties = ["fill", "fill-opacity", "stroke", "stroke-width", "stroke-opacity",
      "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "stroke-dashoffset", "opacity"];
    for (const [index, original] of source.entries()) {
      const computed = getComputedStyle(original);
      for (const prop of properties) {
        const value = computed.getPropertyValue(prop);
        if (value) target[index].setAttribute(prop, value);
      }
      target[index].removeAttribute("class");
      target[index].removeAttribute("style");
    }
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", Math.max(0.01, b[2]));
    clone.setAttribute("height", Math.max(0.01, b[3]));
    return { name, b, svg: new XMLSerializer().serializeToString(clone) };
  }
  function layer(element) {
    const style = getComputedStyle(element);
    if (style.display === "none" || style.visibility !== "visible" || Number(style.opacity) === 0) return [];
    if (element.matches("script, style, template, option, [data-suna-focus-guard], [data-slot=native]")) return [];
    const rect = element.getBoundingClientRect();
    const b = bounds(rect);
    const name = element.getAttribute("data-slot") || element.getAttribute("data-suna-part") || element.getAttribute("data-suna-component") ||
      element.getAttribute("role") || element.localName;
    if (element instanceof SVGSVGElement && b[2] && b[3]) return [svgLayer(element, b, name)];
    if (b[2] <= 0 || b[3] <= 0) return [...element.children].flatMap(layer);

    const background = color(style.backgroundColor);
    const strokeWidths = ["Top", "Right", "Bottom", "Left"].map((side) =>
      style[`border${side}Style`] !== "none" ? number(style[`border${side}Width`]) : 0);
    const strokeColors = ["Top", "Right", "Bottom", "Left"].map((side) => color(style[`border${side}Color`]) || null);
    const maxRadius = Math.min(b[2], b[3]) / 2;
    const radii = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((side) => {
      const value = style[`border${side}Radius`];
      return round(Math.min(maxRadius, value.includes("%") ? number(value) * maxRadius / 50 : number(value)));
    });
    const children = [...element.childNodes].flatMap((node) =>
      node.nodeType === Node.ELEMENT_NODE ? layer(node) : node.nodeType === Node.TEXT_NODE ? textChildren(node, style) : []);
    if (element.matches("select[multiple]")) {
      const visible = Array.from(element.options).slice(0, element.size || 4);
      const rowHeight = (rect.height - strokeWidths[0] - strokeWidths[2]) / (element.size || 4);
      const x = rect.x + strokeWidths[3] + number(style.paddingLeft);
      const width = rect.right - x - strokeWidths[1] - number(style.paddingRight);
      for (const [index, option] of visible.entries()) {
        const y = rect.y + strokeWidths[0] + index * rowHeight;
        const optionStyle = getComputedStyle(option);
        const label = textLayer(option.label, { x: x + 4, y, width: width - 8, height: rowHeight }, optionStyle);
        children.push({
          name: option.selected ? "Selected option" : "Option",
          b: [x, y, width, rowHeight],
          background: option.selected ? color(optionStyle.backgroundColor) || color("rgba(128,128,128,.25)") : undefined,
          children: label ? [label] : [],
        });
      }
    }
    if (element.matches("input, textarea, select:not([multiple])")) {
      const value = element.type === "file" ? "" :
        element instanceof HTMLSelectElement ? element.selectedOptions[0]?.textContent :
        element.type === "password" ? "•".repeat(element.value.length) :
        ["checkbox", "radio", "range", "hidden"].includes(element.type) ? "" : (element.value || element.placeholder);
      if (value) {
        const textStyle = element.placeholder && !element.value ? getComputedStyle(element, "::placeholder") : style;
        const x = rect.x + strokeWidths[3] + number(style.paddingLeft);
        const width = rect.right - x - strokeWidths[1] - number(style.paddingRight);
        const textHeight = number(textStyle.lineHeight) || number(textStyle.fontSize) * 1.2;
        children.push(textLayer(value, { x, y: element.localName === "textarea" ?
          rect.y + strokeWidths[0] + number(style.paddingTop) : rect.y + (b[3] - textHeight) / 2,
          width, height: textHeight }, textStyle, "Value"));
      }
    }
    if (element.matches('input[type="file"]')) {
      const button = getComputedStyle(element, "::file-selector-button");
      const text = "Choose File";
      context.font = `${button.fontWeight} ${button.fontSize} ${button.fontFamily}`;
      const textWidth = context.measureText(text).width;
      const bx = rect.x + strokeWidths[3] + number(style.paddingLeft);
      const h = number(button.minHeight) || b[3];
      const w = textWidth + number(button.paddingLeft) + number(button.paddingRight) +
        number(button.borderLeftWidth) + number(button.borderRightWidth);
      const by = rect.y + (b[3] - h) / 2;
      const radius = number(button.borderTopLeftRadius);
      const buttonBorder = color(button.borderTopColor) || null;
      const baseline = number(button.lineHeight) || number(button.fontSize) * 1.2;
      const messageLine = number(style.lineHeight) || number(style.fontSize) * 1.2;
      children.push({
        name: "File selector", b: [bx, by, w, h], background: color(button.backgroundColor),
        radii: [radius, radius, radius, radius],
        stroke: { widths: [button.borderTopWidth, button.borderRightWidth, button.borderBottomWidth, button.borderLeftWidth].map(number),
          colors: [buttonBorder, buttonBorder, buttonBorder, buttonBorder] },
        children: [textLayer(text, { x: bx + number(button.paddingLeft) + number(button.borderLeftWidth),
          y: by + (h - baseline) / 2, width: textWidth, height: baseline }, button)].filter(Boolean),
      });
      children.push(textLayer("No file chosen", { x: bx + w + number(button.marginRight),
        y: rect.y + (b[3] - messageLine) / 2, width: 140, height: messageLine }, style, "File name"));
    }
    if (element.matches('[data-suna-component="select"]:not([multiple])')) {
      const picker = getComputedStyle(element, "::picker-icon");
      const fill = color(picker.borderBottomColor) || color(style.color);
      if (fill) {
        const x = rect.right - number(style.paddingRight) - strokeWidths[1] - 14;
        const y = rect.y + b[3] / 2 - 6;
        children.push({ name: "Picker icon", b: [x, y, 12, 12],
          svg: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12"><path d="M1 3L6 8L11 3" fill="none" stroke="rgb(${fill.slice(0, 3).join(",")})" stroke-width="2"/></svg>` });
      }
    }
    for (const pseudo of ["::before", "::after"]) {
      const generated = getComputedStyle(element, pseudo);
      if (generated.content === "none" || generated.content === "normal") continue;
      const w = number(generated.width);
      const h = number(generated.height);
      const fill = color(generated.backgroundColor);
      if (w > 0 && h > 0 && fill && generated.position === "absolute") {
        const x = generated.left !== "auto" ? number(generated.left) : b[2] - number(generated.right) - w;
        const y = generated.top !== "auto" ? number(generated.top) : b[3] - number(generated.bottom) - h;
        const matrix = new DOMMatrixReadOnly(generated.transform === "none" ? undefined : generated.transform);
        const radius = Math.min(w / 2, h / 2, number(generated.borderTopLeftRadius));
        const item = { name: pseudo, b: [round(rect.x + x + matrix.e), round(rect.y + y + matrix.f), w, h],
          background: fill, radii: [radius, radius, radius, radius] };
        if (pseudo === "::before") children.unshift(item);
        else children.push(item);
      }
    }
    const outlineWidth = style.outlineStyle !== "none" ? number(style.outlineWidth) : 0;
    const flow = style.display.includes("flex") && style.flexWrap === "nowrap" &&
      ["row", "column"].includes(style.flexDirection) && children.length > 0 &&
      [...element.children].every((child) => !["absolute", "fixed"].includes(getComputedStyle(child).position))
      ? { direction: style.flexDirection, align: style.alignItems, justify: style.justifyContent,
        padding: ["Top", "Right", "Bottom", "Left"].map((side, index) =>
          number(style[`padding${side}`]) + strokeWidths[index]),
        gap: number(style.flexDirection === "row" ? style.columnGap : style.rowGap) }
      : undefined;
    return [{
      name, b, background, radii, children: children.filter(Boolean), flow,
      stroke: strokeWidths.some(Boolean) ? { widths: strokeWidths, colors: strokeColors, dashed: style.borderTopStyle === "dashed" } : undefined,
      effects: effects(style),
      outline: outlineWidth ? { width: outlineWidth, offset: number(style.outlineOffset), color: color(style.outlineColor) } : undefined,
      clip: ["hidden", "clip", "auto", "scroll"].includes(style.overflowX) &&
        ["hidden", "clip", "auto", "scroll"].includes(style.overflowY),
      opacity: Number(style.opacity) === 1 ? undefined : Number(style.opacity),
    }];
  }

  const main = document.querySelector("main");
  const candidates = [...document.querySelectorAll(selector)].filter((element) => !element.parentElement?.closest(selector));
  const outside = candidates.filter((element) => !main.contains(element));
  const fixture = [...main.querySelectorAll("[data-theme]")].at(0);
  const triggers = fixture ? [...fixture.children] : [...main.children];
  const roots = outside.length && !includeTrigger ? outside : candidates.length ?
    [...(includeTrigger ? triggers.filter((node) => !candidates.some((candidate) => node.contains(candidate))) : []), ...candidates] :
    triggers;
  const children = roots.flatMap(layer);
  if (!children.length) {
    // Spacer can intentionally measure zero on one axis.
    const rect = roots[0]?.getBoundingClientRect();
    return rect ? { name: "Root", b: [rect.x, rect.y, Math.max(1, rect.width), Math.max(1, rect.height)], children: [] } : null;
  }
  if (children.length === 1) return children[0];
  const left = Math.min(...children.map(({ b }) => b[0]));
  const top = Math.min(...children.map(({ b }) => b[1]));
  const right = Math.max(...children.map(({ b }) => b[0] + b[2]));
  const bottom = Math.max(...children.map(({ b }) => b[1] + b[3]));
  return { name: "Root", b: [left, top, right - left, bottom - top], children };
}
