/**
 * [ARK SINGLE SOURCE OF TRUTH: /theme.ts]
 * Centralized design tokens integrated 1:1 with `/DESIGN.md` and Material Design 3 (`M3`)
 * dark surface roles (`#0B0C0E` landing canvas + `#131314` observatory surface).
 *
 * Consumed by:
 * - Root Overview & Landing App (`/main.tsx`, `/App.tsx`, `/components/*`)
 * - Standalone Observatory config (`/research-dashboard/config/dashboard.config.ts`)
 */

export interface ArkColorTokens {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  secondary: string;
  tertiary: string;
  canvas: string;
  surface: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  ink: string;
  inkBody: string;
  inkSecondary: string;
  inkMuted: string;
  outline: string;
  outlineVariant: string;
  success: string;
  successContainer: string;
  warning: string;
  warningContainer: string;
  error: string;
  errorContainer: string;
}

export interface ArkTypographyScaleEntry {
  fontFamily: string;
  fontSize: string;
  fontWeight: number;
  lineHeight: string;
  letterSpacing: string;
}

export interface ArkThemeContract {
  name: string;
  version: string;
  polarity: 'dark';
  colors: ArkColorTokens;
  fonts: {
    display: string;
    sans: string;
    mono: string;
  };
  typography: Record<
    'display' | 'heading' | 'subheading' | 'body' | 'bodySm' | 'button' | 'label' | 'mono',
    ArkTypographyScaleEntry
  >;
  rounded: {
    none: string;
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    full: string;
  };
  spacing: {
    xxs: string;
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    xxl: string;
    section: string;
  };
}

export const ARK_THEME: ArkThemeContract = {
  name: 'Agentic Research Kit (ARK)',
  version: '1.0.0',
  polarity: 'dark',
  colors: {
    primary: '#a8c7fa',
    onPrimary: '#062e6f',
    primaryContainer: '#0842a0',
    secondary: '#7fcfff',
    tertiary: '#6dd58c',
    canvas: '#0b0c0e',
    surface: '#131314',
    surfaceContainerLow: '#1b1b1d',
    surfaceContainer: '#1e1f20',
    surfaceContainerHigh: '#282a2c',
    surfaceContainerHighest: '#333537',
    ink: '#f1f3f4',
    inkBody: '#e8eaed',
    inkSecondary: '#b8bcc2',
    inkMuted: '#9aa0a6',
    outline: '#3c4043',
    outlineVariant: '#23252a',
    success: '#6dd58c',
    successContainer: '#0f3d21',
    warning: '#fdd663',
    warningContainer: '#423308',
    error: '#f2b8b5',
    errorContainer: '#8c1d18',
  },
  fonts: {
    display: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    sans: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  typography: {
    display: {
      fontFamily: 'Plus Jakarta Sans',
      fontSize: 'clamp(2.25rem, 4vw, 3.35rem)',
      fontWeight: 600,
      lineHeight: '1.08',
      letterSpacing: '-0.025em',
    },
    heading: {
      fontFamily: 'Plus Jakarta Sans',
      fontSize: '2.25rem',
      fontWeight: 600,
      lineHeight: '1.15',
      letterSpacing: '-0.02em',
    },
    subheading: {
      fontFamily: 'Plus Jakarta Sans',
      fontSize: '1.25rem',
      fontWeight: 600,
      lineHeight: '1.3',
      letterSpacing: '-0.01em',
    },
    body: {
      fontFamily: 'DM Sans',
      fontSize: '1rem',
      fontWeight: 400,
      lineHeight: '1.65',
      letterSpacing: '0',
    },
    bodySm: {
      fontFamily: 'DM Sans',
      fontSize: '0.875rem',
      fontWeight: 400,
      lineHeight: '1.55',
      letterSpacing: '0',
    },
    button: {
      fontFamily: 'DM Sans',
      fontSize: '0.875rem',
      fontWeight: 600,
      lineHeight: '1.25rem',
      letterSpacing: '0',
    },
    label: {
      fontFamily: 'DM Sans',
      fontSize: '0.75rem',
      fontWeight: 500,
      lineHeight: '1rem',
      letterSpacing: '0',
    },
    mono: {
      fontFamily: 'JetBrains Mono',
      fontSize: '0.8125rem',
      fontWeight: 500,
      lineHeight: '1.25rem',
      letterSpacing: '0',
    },
  },
  rounded: {
    none: '0px',
    xs: '4px',
    sm: '6px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
  },
  spacing: {
    xxs: '4px',
    xs: '8px',
    sm: '12px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px',
    section: '80px',
  },
};

/**
 * M3 semantic CSS custom properties compatible with `research-dashboard/styles/tokens.css`
 * and `DASHBOARD_CONFIG.themeOverrides`.
 */
export const ARK_M3_CSS_VARIABLES: Record<string, string> = {
  '--md-sys-color-background': ARK_THEME.colors.canvas,
  '--md-sys-color-surface': ARK_THEME.colors.surface,
  '--md-sys-color-surface-container-low': ARK_THEME.colors.surfaceContainerLow,
  '--md-sys-color-surface-container': ARK_THEME.colors.surfaceContainer,
  '--md-sys-color-surface-container-high': ARK_THEME.colors.surfaceContainerHigh,
  '--md-sys-color-surface-container-highest': ARK_THEME.colors.surfaceContainerHighest,
  '--md-sys-color-on-surface': ARK_THEME.colors.inkBody,
  '--md-sys-color-on-surface-variant': ARK_THEME.colors.inkSecondary,
  '--md-sys-color-outline': ARK_THEME.colors.outline,
  '--md-sys-color-outline-variant': ARK_THEME.colors.outlineVariant,
  '--md-sys-color-primary': ARK_THEME.colors.primary,
  '--md-sys-color-on-primary': ARK_THEME.colors.onPrimary,
  '--md-sys-color-primary-container': ARK_THEME.colors.primaryContainer,
  '--md-sys-color-secondary': ARK_THEME.colors.secondary,
  '--md-sys-color-tertiary': ARK_THEME.colors.tertiary,
  '--md-sys-color-success': ARK_THEME.colors.success,
  '--md-sys-color-success-container': ARK_THEME.colors.successContainer,
  '--md-sys-color-warning': ARK_THEME.colors.warning,
  '--md-sys-color-warning-container': ARK_THEME.colors.warningContainer,
  '--md-sys-color-error': ARK_THEME.colors.error,
  '--md-sys-color-error-container': ARK_THEME.colors.errorContainer,
  '--ark-color-ink': ARK_THEME.colors.ink,
  '--ark-color-ink-muted': ARK_THEME.colors.inkMuted,
  '--ark-radius-xs': ARK_THEME.rounded.xs,
  '--ark-radius-sm': ARK_THEME.rounded.sm,
  '--ark-radius-md': ARK_THEME.rounded.md,
  '--ark-radius-lg': ARK_THEME.rounded.lg,
  '--ark-radius-xl': ARK_THEME.rounded.xl,
  '--ark-font-display': ARK_THEME.fonts.display,
  '--ark-font-sans': ARK_THEME.fonts.sans,
  '--ark-font-mono': ARK_THEME.fonts.mono,
};

/**
 * Subset of M3 overrides specifically scoped to the standalone `research-dashboard`
 * so its `#131314` observatory ground remains preserved while syncing accents & typography.
 */
export const ARK_DASHBOARD_THEME_OVERRIDES: Partial<Record<string, string>> = {
  '--md-sys-color-primary': ARK_THEME.colors.primary,
  '--md-sys-color-on-primary': ARK_THEME.colors.onPrimary,
  '--md-sys-color-primary-container': ARK_THEME.colors.primaryContainer,
  '--md-sys-color-secondary': ARK_THEME.colors.secondary,
  '--md-sys-color-tertiary': ARK_THEME.colors.tertiary,
  '--md-sys-color-success': ARK_THEME.colors.success,
  '--md-sys-color-warning': ARK_THEME.colors.warning,
  '--md-sys-color-error': ARK_THEME.colors.error,
  '--font-sans': ARK_THEME.fonts.sans,
  '--font-mono': ARK_THEME.fonts.mono,
};

/**
 * Injects `/DESIGN.md`-backed CSS custom properties into `:root` at runtime.
 */
export function applyArkThemeTokens(
  target: HTMLElement | null = typeof document !== 'undefined' ? document.documentElement : null,
): void {
  if (!target) return;
  for (const [token, value] of Object.entries(ARK_M3_CSS_VARIABLES)) {
    target.style.setProperty(token, value);
  }
}

export default ARK_THEME;
