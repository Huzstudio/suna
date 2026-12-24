export default {
  id: "brand-fixture",
  name: "Synthetic test brand",
  overrides: {
    shared: {
      "semantic.color.brand.primary": "#123456",
      "semantic.color.brand.hover": "#102a43",
      "semantic.color.brand.pressed": "#0b1f33",
      "semantic.color.brand.foreground": "#ffffff",
      "radius.primitive.radius.radius.md.px": "12px",
      "typography.semantic.typography.body.md.fontWeight": 900,
      "typography.semantic.typography.body.md.fontSize": "18px",
      "typography.semantic.typography.body.md.letterSpacing": "-0.02em",
    },
    light: {
      "semantic.color.light.foreground.link": "#1245ab",
    },
    dark: {
      "semantic.color.dark.foreground.primary": "#f8fafc",
    },
  },
};
