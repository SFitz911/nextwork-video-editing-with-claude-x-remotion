// Pure style resolution from theme.json. No React, no Remotion.

export function resolveStyle(theme) {
  const { colors, font } = theme;
  const family = font.family;
  return {
    background: colors.background,
    titlePanel: colors.titlePanel,
    title: {
      color: colors.title,
      fontFamily: family,
      fontSize: font.sizes.title,
      fontWeight: 700,
    },
    subtitle: {
      color: colors.subtitle,
      fontFamily: family,
      fontSize: font.sizes.subtitle,
      fontWeight: 400,
    },
    bar: {
      background: colors.barBackground,
      accent: colors.barAccent,
    },
    name: {
      color: colors.name,
      fontFamily: family,
      fontSize: font.sizes.name,
      fontWeight: 700,
    },
    role: {
      color: colors.role,
      fontFamily: family,
      fontSize: font.sizes.role,
      fontWeight: 400,
    },
    diagram: {
      boxFill: colors.diagramBox,
      boxStroke: colors.diagramBoxStroke,
      arrow: colors.diagramArrow,
      text: colors.diagramText,
      fontFamily: family,
      fontSize: font.sizes.diagram,
    },
  };
}
