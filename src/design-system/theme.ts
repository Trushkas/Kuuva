export const colors = {
  background: '#FBFAFE',
  surface: '#FFFFFF',
  surfaceTint: '#F4F0FA',
  ink: '#29133F',
  muted: '#624C73',
  subtle: '#8A7C96',
  border: '#E9E1F0',
  primary: '#7650B9',
  primaryDark: '#5D3A98',
  lilac: '#E9DFFF',
  warm: '#F4B86A',
  cardText: '#E7DFF0',
  white: '#FFFFFF',
  danger: '#B54747',
} as const;

export const spacing = { xs: 6, sm: 12, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 10, md: 16, lg: 24, pill: 999 } as const;
export const typography = {
  display: { fontSize: 38 },
  screenTitle: { fontSize: 30 },
  sectionTitle: { fontSize: 18 },
  body: { fontSize: 17 },
  secondary: { fontSize: 15 },
  caption: { fontSize: 12 },
} as const;
