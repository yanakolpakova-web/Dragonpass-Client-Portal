/**
 * Proposed Ant Design theme for the Client Portal.
 *
 * Replaces the empty `token: {}` currently passed to ConfigProvider in
 * BaseThemeProvider. Every value below already exists in the product as a
 * CSS custom property; the named var is given beside each one. Values marked
 * NEW do not exist in the build yet and are the only ones that need a decision.
 *
 * Target: antd 5.29.2. Light mode only — the product has no dark mode.
 */
import type { ThemeConfig } from 'antd';
import { theme } from 'antd';

export const dragonpassTheme: ThemeConfig = {
  algorithm: theme.defaultAlgorithm,

  token: {
    // ---- brand -------------------------------------------------------
    colorPrimary:            '#0a2333',  // --color-primary-dark
    colorPrimaryHover:       '#152c3c',  // found in HomePage CSS as the hover
    colorPrimaryActive:      '#061a26',  // NEW — no pressed navy exists in the build
    colorPrimaryBg:          '#f1f5f9',  // --color-gray-100  (nav active, selected row)
    colorPrimaryBgHover:     '#e2e8f0',  // --color-gray-200
    colorPrimaryBorder:      '#cad5e2',  // --color-gray-300
    colorPrimaryBorderHover: '#90a1b9',  // --color-gray-400

    // ---- text --------------------------------------------------------
    colorTextHeading:        '#0a2333',  // --color-text-heading
    colorText:               '#0f172b',  // --color-text-dark
    colorTextSecondary:      '#45556c',  // --color-text-secondary
    colorTextTertiary:       '#62748e',  // --color-text-muted
    colorTextQuaternary:     '#90a1b9',  // --color-text-light
    colorTextDescription:    '#62748e',  // --color-text-muted
    colorTextPlaceholder:    '#90a1b9',  // --color-text-light
    colorTextDisabled:       '#90a1b9',  // --color-text-light

    // ---- surfaces & lines --------------------------------------------
    colorBgContainer:        '#ffffff',  // --color-bg-white
    colorBgElevated:         '#ffffff',  // --color-bg-white
    colorBgLayout:           '#f8fafc',  // --color-bg-page
    colorBgMask:             'rgba(0, 0, 0, 0.5)', // --modal-backdrop
    colorBorder:             '#cad5e2',  // --color-gray-300 / --input-border-color
    colorBorderSecondary:    '#e2e8f0',  // --color-gray-200 / --card-border-color
    colorSplit:              '#e2e8f0',  // --color-gray-200
    colorFillQuaternary:     '#f8fafc',  // --color-gray-50  (row hover)
    colorFillTertiary:       '#f1f5f9',  // --color-gray-100
    colorFillSecondary:      '#e2e8f0',  // --color-gray-200
    colorFill:               '#cad5e2',  // --color-gray-300

    // ---- status ------------------------------------------------------
    colorSuccess:            '#008236',  // --color-green-success
    colorSuccessBg:          '#ecfdf5',  // --color-success-bg
    colorSuccessBorder:      '#a4f4cf',  // --color-success-border
    colorSuccessText:        '#007a55',  // --color-success-text

    colorWarning:            '#a16207',  // --color-yellow-700
    colorWarningBg:          '#fef9c3',  // --color-warning-bg
    colorWarningBorder:      '#fde68a',  // --color-warning-border
    colorWarningText:        '#a16207',  // --color-warning-text

    colorError:              '#dc2626',  // --color-red-600
    colorErrorBg:            '#fff1f2',  // --color-error-bg
    colorErrorBorder:        '#ffccd3',  // --color-error-border
    colorErrorText:          '#c70036',  // --color-error-text

    colorInfo:               '#1447e6',  // --color-info-text
    colorInfoBg:             '#eff6ff',  // --color-info-bg
    colorInfoBorder:         '#bedbff',  // --color-info-border
    colorLink:               '#1d4ed8',  // --color-blue-700

    // ---- focus ring --------------------------------------------------
    controlOutline:          'rgba(10, 35, 51, 0.2)', // already in the CSS

    // ---- typography (not colour, but it belongs in this object) ------
    fontFamily: "'Cabin', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },

  components: {
    Layout: {
      headerBg: '#ffffff',
      siderBg:  '#ffffff',
      bodyBg:    '#f8fafc',  // --color-bg-page
      triggerBg: '#f8fafc',  // --color-bg-page
      // antd's stock #001529 / #002140 are never wanted here
    },
    Menu: {
      itemSelectedBg:    '#f1f5f9',  // --color-gray-100
      itemSelectedColor: '#0a2333',  // --color-primary-dark
      itemHoverBg:       '#f1f5f9',
    },
    Table: {
      headerBg:     '#f8fafc',  // --table-header-bg
      rowHoverBg:   '#f8fafc',  // --table-row-hover-bg
      borderColor:  '#e2e8f0',  // --table-border-color
    },
    Card: {
      colorBorderSecondary: '#e2e8f0',  // --card-border-color
    },
  },
};

/**
 * Chart palettes. antd does not theme charts, so these stay CSS variables /
 * exported constants. Both were checked against the six colour-vision and
 * contrast gates; the six palettes they replace were not.
 */

// Categorical — identity. Fixed order, assigned in sequence, never cycled.
// Scatter, bubble and small-multiples cap at the first three slots.
export const chartCategorical = [
  '#2563eb', // 1 blue
  '#e4642d', // 2 orange   — --color-orange-accent
  '#1d9a95', // 3 teal     — kept from the current series palette
  '#d97706', // 4 amber
  '#eb2f96', // 5 magenta
  '#15803d', // 6 green    — --color-green-700
  '#8200db', // 7 violet   — --color-purple-accent
  '#dc2626', // 8 red      — --color-red-600
] as const;

// Sequential — magnitude. One hue, light to dark. This is the product's own
// --color-gray-* ramp with the top step dropped (it failed contrast on white).
export const chartSequential = [
  '#90a1b9', // --color-gray-400
  '#62748e', // --color-gray-500
  '#45556c', // --color-gray-600
  '#314158', // --color-gray-700
  '#0f172b', // --color-gray-900
] as const;
