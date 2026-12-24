export type PositionerSide = "top" | "right" | "bottom" | "left";
export type PositionerAlignment = "start" | "center" | "end";
export type PositionerPlacement =
  | PositionerSide
  | `${PositionerSide}-${Exclude<PositionerAlignment, "center">}`;
export type PositionerDirection = "ltr" | "rtl";

export interface PositionerRect {
  top: number;
  right: number;
  bottom: number;
  left: number;
  width: number;
  height: number;
}

export interface PositionerCalculationInput {
  anchor: PositionerRect;
  floating: Pick<PositionerRect, "width" | "height">;
  boundary: PositionerRect;
  placement: PositionerPlacement;
  direction: PositionerDirection;
  offset: number;
  alignmentOffset: number;
  collisionPadding: number;
  arrow?: Pick<PositionerRect, "width" | "height">;
}

export interface PositionerGeometry {
  x: number;
  y: number;
  side: PositionerSide;
  placement: PositionerPlacement;
  availableWidth: number;
  availableHeight: number;
  arrowX: number | null;
  arrowY: number | null;
}

const oppositeSide: Record<PositionerSide, PositionerSide> = {
  top: "bottom",
  right: "left",
  bottom: "top",
  left: "right",
};

function clamp(value: number, minimum: number, maximum: number) {
  return Math.max(minimum, Math.min(value, Math.max(minimum, maximum)));
}

function parsePlacement(placement: PositionerPlacement) {
  const [side, alignment = "center"] = placement.split("-") as [
    PositionerSide,
    PositionerAlignment?,
  ];
  return { side, alignment };
}

function placementFor(side: PositionerSide, alignment: PositionerAlignment) {
  return alignment === "center" ? side : (`${side}-${alignment}` as PositionerPlacement);
}

function sideSpace(
  side: PositionerSide,
  anchor: PositionerRect,
  boundary: PositionerRect,
  padding: number,
) {
  switch (side) {
    case "top":
      return Math.max(0, anchor.top - boundary.top - padding);
    case "right":
      return Math.max(0, boundary.right - anchor.right - padding);
    case "bottom":
      return Math.max(0, boundary.bottom - anchor.bottom - padding);
    case "left":
      return Math.max(0, anchor.left - boundary.left - padding);
  }
}

function initialCoordinates(
  side: PositionerSide,
  alignment: PositionerAlignment,
  input: PositionerCalculationInput,
) {
  const { anchor, floating, direction, offset, alignmentOffset } = input;
  const logicalCrossOffset = direction === "rtl" ? -alignmentOffset : alignmentOffset;
  let x: number;
  let y: number;

  if (side === "top" || side === "bottom") {
    if (alignment === "center") {
      x = anchor.left + (anchor.width - floating.width) / 2;
    } else {
      const startsAtRight = (alignment === "start") === (direction === "rtl");
      x = startsAtRight ? anchor.right - floating.width : anchor.left;
      x += logicalCrossOffset;
    }
    y = side === "top" ? anchor.top - floating.height - offset : anchor.bottom + offset;
    return { x, y };
  }

  if (alignment === "center") {
    y = anchor.top + (anchor.height - floating.height) / 2;
  } else {
    y = alignment === "start" ? anchor.top : anchor.bottom - floating.height;
    y += alignmentOffset;
  }
  x = side === "left" ? anchor.left - floating.width - offset : anchor.right + offset;
  return { x, y };
}

/** Calculate fixed-position geometry without reading browser globals. */
export function calculatePosition(input: PositionerCalculationInput): PositionerGeometry {
  const padding = Math.max(0, Number.isFinite(input.collisionPadding) ? input.collisionPadding : 0);
  const offset = Number.isFinite(input.offset) ? input.offset : 0;
  const alignmentOffset = Number.isFinite(input.alignmentOffset) ? input.alignmentOffset : 0;
  const normalizedInput = {
    ...input,
    offset,
    alignmentOffset,
  };
  const parsed = parsePlacement(input.placement);
  const currentSize =
    parsed.side === "top" || parsed.side === "bottom"
      ? input.floating.height
      : input.floating.width;
  const currentSpace = Math.max(
    0,
    sideSpace(parsed.side, input.anchor, input.boundary, padding) - offset,
  );
  const alternative = oppositeSide[parsed.side];
  const alternativeSpace = Math.max(
    0,
    sideSpace(alternative, input.anchor, input.boundary, padding) - offset,
  );
  const side =
    currentSpace < currentSize && alternativeSpace > currentSpace ? alternative : parsed.side;
  const placement = placementFor(side, parsed.alignment);
  const { x: rawX, y: rawY } = initialCoordinates(side, parsed.alignment, normalizedInput);
  const minX = input.boundary.left + padding;
  const minY = input.boundary.top + padding;
  const maxX = input.boundary.right - padding - input.floating.width;
  const maxY = input.boundary.bottom - padding - input.floating.height;
  const x = clamp(rawX, minX, maxX);
  const y = clamp(rawY, minY, maxY);
  const availableWidth =
    side === "left" || side === "right"
      ? Math.max(0, sideSpace(side, input.anchor, input.boundary, padding) - offset)
      : Math.max(0, input.boundary.width - padding * 2);
  const availableHeight =
    side === "top" || side === "bottom"
      ? Math.max(0, sideSpace(side, input.anchor, input.boundary, padding) - offset)
      : Math.max(0, input.boundary.height - padding * 2);
  const arrowX = input.arrow
    ? side === "top" || side === "bottom"
      ? clamp(
          input.anchor.left + input.anchor.width / 2 - x - input.arrow.width / 2,
          padding,
          input.floating.width - input.arrow.width - padding,
        )
      : null
    : null;
  const arrowY = input.arrow
    ? side === "left" || side === "right"
      ? clamp(
          input.anchor.top + input.anchor.height / 2 - y - input.arrow.height / 2,
          padding,
          input.floating.height - input.arrow.height - padding,
        )
      : null
    : null;

  return {
    x,
    y,
    side,
    placement,
    availableWidth,
    availableHeight,
    arrowX,
    arrowY,
  };
}
