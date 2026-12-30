import { BlockShape, ColorScheme, type ContributionLevel, GraphSize } from '~/enums'

import type { ThemePreset, Themes } from './types'

export const enum StorageKeys {
  /** 搜索输入持久化存储键 */
  SearchInput = 'greenwall.searchInput.v1',
  /** AI 配置持久化存储键 */
  AiConfig = 'greenwall.aiConfig.v1',
  /** AI 年度总结历史版本存储键（按用户 + 年份拼出完整键） */
  AiReport = 'greenwall.aiReport.v1',
  /** 最近搜索的 GitHub 用户存储键 */
  RecentUsers = 'gw:recent_github_users:v1',
}

export const levels = {
  Null: -1,
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
} satisfies Record<ContributionLevel, -1 | 0 | 1 | 2 | 3 | 4>

export const DEFAULT_LEVEL_COLORS: ThemePreset['levelColors'] = [
  '#ebedf0',
  '#9be9a8',
  '#40c463',
  '#30a14e',
  '#216e39',
]

/**
 * 图表基础尺寸配置（像素值）
 */
export const GRAPH_SIZE_BASE = {
  small: { blockSize: 10, blockGap: 2, blockRound: 2 },
  medium: { blockSize: 11, blockGap: 2.5, blockRound: 3 },
  large: { blockSize: 12, blockGap: 4, blockRound: 3 },
} as const

/**
 * 图表 CSS 变量配置
 *
 * 根据不同尺寸设置对应的 CSS 变量值，用于控制：
 * - 图表容器的实际像素尺寸
 * - HTML 元素（月份标签、星期标签、图例）的布局
 * - SVG 容器的外部尺寸
 */
export const sizeProperties = {
  [GraphSize.Small]: {
    ['--block-size']: `${GRAPH_SIZE_BASE.small.blockSize}px`,
    ['--block-round']: `${GRAPH_SIZE_BASE.small.blockRound}px`,
    ['--block-gap']: `${GRAPH_SIZE_BASE.small.blockGap}px`,
  },
  [GraphSize.Medium]: {
    ['--block-size']: `${GRAPH_SIZE_BASE.medium.blockSize}px`,
    ['--block-round']: `${GRAPH_SIZE_BASE.medium.blockRound}px`,
    ['--block-gap']: `${GRAPH_SIZE_BASE.medium.blockGap}px`,
  },
  [GraphSize.Large]: {
    ['--block-size']: `${GRAPH_SIZE_BASE.large.blockSize}px`,
    ['--block-round']: `${GRAPH_SIZE_BASE.large.blockRound}px`,
    ['--block-gap']: `${GRAPH_SIZE_BASE.large.blockGap}px`,
  },
} as const satisfies Record<
  GraphSize,
  {
    ['--block-size']: string
    ['--block-round']: string
    ['--block-gap']: string
  }
>

/**
 * SVG 热力图相关常量
 *
 * 这些常量用于 SVG viewBox 坐标系统，基于 Small 尺寸的像素值计算相对比例。
 * SVG 使用相对单位，通过 CSS 控制实际渲染尺寸，确保缩放时保持正确的比例。
 */
const _base = GRAPH_SIZE_BASE.small
const _cellUnit = _base.blockSize + _base.blockGap

export const SVG_GRAPH_CONSTANTS = {
  DAYS_IN_WEEK: 7,
  CELL_UNIT: 1,
  BLOCK_RATIO: _base.blockSize / _cellUnit,
  CORNER_RADIUS_SQUARE: _base.blockRound / _cellUnit,
  CORNER_RADIUS_ROUND: (_base.blockSize / _cellUnit) / 2,
} as const

export const DEFAULT_SIZE: GraphSize = GraphSize.Small

export const DEFAULT_THEME: Themes = 'Classic'

export const DEFAULT_BLOCK_SHAPE: BlockShape = BlockShape.Square

interface PaletteThemeOptions extends Pick<ThemePreset, 'name' | 'label' | 'mode' | 'levelColors'> {
  foreground: string
  background: string
}

/**
 * 由纯色调色板生成主题预设
 *
 * 来源调色板只定义了背景、文字和 5 个等级颜色，边框与外层容器等颜色在此统一推导。
 */
function createPaletteTheme({
  foreground,
  background,
  levelColors,
  ...rest
}: PaletteThemeOptions): ThemePreset {
  return {
    ...rest,
    colorForeground: foreground,
    colorBackground: background,
    colorSecondary: levelColors[0],
    colorPrimary: levelColors[4],
    colorBorder: `color-mix(in srgb, ${foreground} 16%, transparent)`,
    colorBackgroundContainer: levelColors[0],
    levelColors,
  }
}

export const THEME_PRESETS = [
  {
    name: 'Classic',
    mode: ColorScheme.Light,
    colorForeground: '#24292f',
    colorBackground: '#fff',
    colorSecondary: 'rgba(245, 245, 245, 0.38)',
    colorPrimary: 'rgb(56, 56, 56)',
    colorBorder: 'color-mix(in srgb, rgba(218, 218, 218, 0.48), transparent 0%)',
    colorBackgroundContainer:
      'linear-gradient(140deg, rgb(241 245 249 / 0.8) 0%, rgb(241 245 249 / 0.5) 100%)',
    levelColors: DEFAULT_LEVEL_COLORS,
  },
  {
    name: 'Midnight',
    mode: ColorScheme.Dark,
    colorForeground: 'rgba(255, 255, 255, 0.98)',
    colorBackground: 'rgba(0, 0, 0, 0.76)',
    colorSecondary: 'rgba(115, 115, 115, 0.15)',
    colorPrimary: 'rgba(135, 231, 242, 1)',
    colorBorder: 'rgba(105, 105, 105, 0.5)',
    colorBackgroundContainer: 'linear-gradient(140deg, rgb(76, 200, 200) 0%, rgb(32, 32, 51) 100%)',
    levelColors: [
      'var(--theme-secondary)',
      'color-mix(in srgb, var(--theme-primary) 35%, var(--theme-secondary))',
      'color-mix(in srgb, var(--theme-primary) 60%, var(--theme-secondary))',
      'color-mix(in srgb, var(--theme-primary) 75%, var(--theme-secondary))',
      'var(--theme-primary)',
    ],
  },
  {
    name: 'Sunset',
    mode: ColorScheme.Dark,
    colorForeground: '#fff',
    colorBackground: 'rgba(16, 4, 4, 0.84)',
    colorSecondary: 'rgba(60, 32, 32, 0.85)',
    colorPrimary: 'rgba(251, 165, 157, 1)',
    colorBorder: 'color-mix(in srgb, rgba(176, 172, 172, 0.36), transparent 0%)',
    colorBackgroundContainer: 'url(/images/background/sunset.webp) no-repeat center center / cover',
    levelColors: [
      'color-mix(in srgb, var(--theme-primary) 10%, var(--theme-secondary))',
      'color-mix(in srgb, var(--theme-primary) 35%, var(--theme-secondary))',
      'color-mix(in srgb, var(--theme-primary) 60%, var(--theme-secondary))',
      'color-mix(in srgb, var(--theme-primary) 75%, var(--theme-secondary))',
      'var(--theme-primary)',
    ],
  },
  {
    name: 'Violet',
    mode: ColorScheme.Dark,
    colorForeground: 'rgb(235, 234, 234)',
    colorBackground: 'rgba(21, 21, 39, 0.92)',
    colorSecondary: 'rgba(48, 48, 80, 0.8)',
    colorPrimary: 'rgba(156, 156, 210, 1)',
    colorBorder: 'color-mix(in srgb, rgba(97, 97, 121, 0.55), transparent 0%)',
    colorBackgroundContainer: 'url(/images/background/lead.webp) no-repeat center center / cover',
    levelColors: [
      'var(--theme-secondary)',
      'color-mix(in srgb, var(--theme-primary) 35%, var(--theme-secondary))',
      'color-mix(in srgb, var(--theme-primary) 60%, var(--theme-secondary))',
      'color-mix(in srgb, var(--theme-primary) 75%, var(--theme-secondary))',
      'var(--theme-primary)',
    ],
  },
  {
    name: 'GreenWall',
    mode: ColorScheme.Light,
    colorForeground: '#24292f',
    colorBackground: '#fff',
    colorSecondary: 'rgba(245, 245, 245, 0.38)',
    colorPrimary: 'rgb(56, 56, 56)',
    colorBorder: 'color-mix(in srgb, rgba(218, 218, 218, 0.48), transparent 0%)',
    colorBackgroundContainer:
      'var(--color-slate-50)',
    levelColors: [
      '#ebedf0',
      'var(--color-brand-300)',
      'var(--color-brand-500)',
      'var(--color-brand-700)',
      'var(--color-brand-900)',
    ],
    selectable: false,
  },
  // 以下配色与顺序来自 sallar/github-contributions-chart（MIT）
  createPaletteTheme({
    name: 'GitHub',
    mode: ColorScheme.Light,
    foreground: '#000000',
    background: '#ffffff',
    levelColors: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
  }),
  createPaletteTheme({
    name: 'GitHubClassic',
    label: 'GitHub Classic',
    mode: ColorScheme.Light,
    foreground: '#000000',
    background: '#ffffff',
    levelColors: ['#ebedf0', '#c6e48b', '#7bc96f', '#239a3b', '#196127'],
  }),
  createPaletteTheme({
    name: 'GitHubDark',
    label: 'GitHub Dark',
    mode: ColorScheme.Dark,
    foreground: '#ffffff',
    background: '#101217',
    levelColors: ['#161b22', '#003820', '#00602d', '#10983d', '#27d545'],
  }),
  createPaletteTheme({
    name: 'Halloween',
    mode: ColorScheme.Light,
    foreground: '#000000',
    background: '#ffffff',
    levelColors: ['#ebedf0', '#ffee4a', '#ffc501', '#fe9600', '#03001c'],
  }),
  createPaletteTheme({
    name: 'Teal',
    mode: ColorScheme.Light,
    foreground: '#000000',
    background: '#ffffff',
    levelColors: ['#ebedf0', '#7fffd4', '#76eec6', '#66cdaa', '#458b74'],
  }),
  createPaletteTheme({
    name: 'LeftPad',
    label: '@left_pad',
    mode: ColorScheme.Dark,
    foreground: '#ffffff',
    background: '#000000',
    levelColors: ['#2f2f2f', '#646464', '#a5a5a5', '#dddddd', '#f6f6f6'],
  }),
  createPaletteTheme({
    name: 'Dracula',
    mode: ColorScheme.Dark,
    foreground: '#f8f8f2',
    background: '#181818',
    levelColors: ['#282a36', '#44475a', '#6272a4', '#bd93f9', '#ff79c6'],
  }),
  createPaletteTheme({
    name: 'Blue',
    mode: ColorScheme.Dark,
    foreground: '#c0c0c0',
    background: '#181818',
    levelColors: ['#222222', '#263342', '#344e6c', '#416895', '#4f83bf'],
  }),
  createPaletteTheme({
    name: 'Panda',
    label: 'Panda 🐼',
    mode: ColorScheme.Dark,
    foreground: '#e6e6e6',
    background: '#2b2c2f',
    levelColors: ['#242526', '#34353b', '#6fc1ff', '#19f9d8', '#ff4b82'],
  }),
  createPaletteTheme({
    name: 'Sunny',
    mode: ColorScheme.Light,
    foreground: '#000000',
    background: '#ffffff',
    levelColors: ['#fff9ae', '#f8ed62', '#e9d700', '#dab600', '#a98600'],
  }),
  createPaletteTheme({
    name: 'Pink',
    mode: ColorScheme.Light,
    foreground: '#000000',
    background: '#ffffff',
    levelColors: ['#ebedf0', '#e48bdc', '#ca5bcc', '#a74aa8', '#61185f'],
  }),
  createPaletteTheme({
    name: 'YlGnBu',
    mode: ColorScheme.Light,
    foreground: '#000000',
    background: '#ffffff',
    levelColors: ['#ebedf0', '#a1dab4', '#41b6c4', '#2c7fb8', '#253494'],
  }),
  createPaletteTheme({
    name: 'SolarizedDark',
    label: 'Solarized Dark',
    mode: ColorScheme.Dark,
    foreground: '#93a1a1',
    background: '#002b36',
    levelColors: ['#073642', '#268bd2', '#2aa198', '#b58900', '#d33682'],
  }),
  createPaletteTheme({
    name: 'SolarizedLight',
    label: 'Solarized Light',
    mode: ColorScheme.Light,
    foreground: '#586e75',
    background: '#fdf6e3',
    levelColors: ['#eee8d5', '#b58900', '#cb4b16', '#dc322f', '#6c71c4'],
  }),
] satisfies ThemePreset[]
