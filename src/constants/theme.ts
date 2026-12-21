export const Palette = {
  deep: '#083C9E',
  primary: '#0B57D0',
  bright: '#1B72E5',
  sheet: '#E8F0FF',
  surface: '#FFFFFF',
  ink: '#0A1F44',
  inkSoft: '#4E648C',
  line: '#D3E2FB',
  success: '#0F9D58',
  successSoft: '#E3F7EC',
  danger: '#E5484D',
  dangerSoft: '#FDECEC',
  warning: '#B54708',
  warningSoft: '#FEF0C7',
  onPrimary: '#FFFFFF',
  nav: '#072C6E',
  navMuted: '#8FB2EA',
} as const;

export const Gradient = [Palette.deep, Palette.primary, Palette.bright] as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 20,
  six: 24,
  seven: 32,
  eight: 40,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const MaxContentWidth = 520;
