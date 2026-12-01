/**
 * Design system — Teal / Emerald (no orange)
 */

export const lightColors = {
  // Brand — teal
  primary: '#0D9488',
  primaryDark: '#0F766E',
  primarySoft: '#CCFBF1',
  primaryMuted: '#99F6E4',
  accent: '#0891B2',
  accentSoft: '#CFFAFE',
  teal: '#0D9488',
  tealSoft: '#CCFBF1',
  purple: '#7C3AED',
  purpleSoft: '#F3EEFF',

  // Surfaces
  bg: '#F5F9F8',
  bgAlt: '#E8F2F0',
  card: '#FFFFFF',
  cardElevated: '#FFFFFF',
  inputBg: '#FFFFFF',
  tabBar: '#FFFFFF',
  overlay: 'rgba(15, 40, 38, 0.45)',

  // Text
  text: '#134E4A',
  textSecondary: '#3F6B66',
  muted: '#6B8F8A',
  inverse: '#FFFFFF',
  heroText: '#E0F7F4',

  // Borders
  border: '#D5E8E4',
  borderStrong: '#B0D4CE',
  divider: '#E5F0ED',

  // Semantic
  success: '#059669',
  successSoft: '#D1FAE5',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  warning: '#CA8A04',
  info: '#0284C7',

  chipBg: '#FFFFFF',
  chipActive: '#0D9488',
  tabInactive: '#8AAAA5',
  star: '#EAB308',
  starEmpty: '#D5E0DC',
};

export const darkColors = {
  primary: '#2DD4BF',
  primaryDark: '#14B8A6',
  primarySoft: '#134E4A',
  primaryMuted: '#115E59',
  accent: '#22D3EE',
  accentSoft: '#164E63',
  teal: '#2DD4BF',
  tealSoft: '#134E4A',
  purple: '#A78BFA',
  purpleSoft: '#2E1F5E',

  bg: '#0B1211',
  bgAlt: '#12201E',
  card: '#152422',
  cardElevated: '#1A2E2B',
  inputBg: '#152422',
  tabBar: '#0F1A18',
  overlay: 'rgba(0, 0, 0, 0.6)',

  text: '#E8F5F2',
  textSecondary: '#A7C4BE',
  muted: '#7A9E97',
  inverse: '#0B1211',
  heroText: '#CCFBF1',

  border: '#1E3330',
  borderStrong: '#2A4540',
  divider: '#1A2C29',

  success: '#34D399',
  successSoft: '#064E3B',
  danger: '#F87171',
  dangerSoft: '#450A0A',
  warning: '#FBBF24',
  info: '#38BDF8',

  chipBg: '#152422',
  chipActive: '#2DD4BF',
  tabInactive: '#6B8F8A',
  star: '#FBBF24',
  starEmpty: '#2A3D3A',
};

export const colors = lightColors;

export const difficultyColor = {
  Easy: '#059669',
  Medium: '#CA8A04',
  Hard: '#DC2626',
};

export const typography = {
  hero: { fontSize: 30, fontWeight: '900', letterSpacing: -0.5, lineHeight: 36 },
  h1: { fontSize: 26, fontWeight: '900', letterSpacing: -0.3, lineHeight: 32 },
  h2: { fontSize: 20, fontWeight: '800', letterSpacing: -0.2, lineHeight: 26 },
  h3: { fontSize: 17, fontWeight: '800', lineHeight: 22 },
  body: { fontSize: 15, fontWeight: '500', lineHeight: 22 },
  bodyBold: { fontSize: 15, fontWeight: '700', lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  tiny: { fontSize: 11, fontWeight: '600', lineHeight: 14 },
  button: { fontSize: 16, fontWeight: '800', letterSpacing: 0.2 },
  buttonSm: { fontSize: 13, fontWeight: '700' },
};

export const space = {
  xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 40,
};

export const radius = {
  xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 28, full: 999,
};

export const shadow = {
  shadowColor: '#0F3D38',
  shadowOpacity: 0.1,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
};

export const shadowLg = {
  shadowColor: '#0F3D38',
  shadowOpacity: 0.16,
  shadowRadius: 20,
  shadowOffset: { width: 0, height: 8 },
  elevation: 6,
};

export const shadowSm = {
  shadowColor: '#0F3D38',
  shadowOpacity: 0.06,
  shadowRadius: 6,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
};

export function makeStyles(c) {
  return {
    screen: { flex: 1, backgroundColor: c.bg },
    card: {
      backgroundColor: c.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: c.border,
      ...shadow,
    },
    primaryBtn: {
      backgroundColor: c.primary,
      paddingVertical: 16,
      paddingHorizontal: 24,
      borderRadius: radius.md,
      alignItems: 'center',
      ...shadow,
    },
    primaryBtnText: { color: c.inverse, ...typography.button },
  };
}
