import type { Theme } from '../context/themeContextDef'

export type ChartTheme = {
  grid: string
  axis: string
  tooltipBg: string
  tooltipBorder: string
  tooltipLabel: string
  lineStroke: string
  lineDot: string
  barStart: string
  barEnd: string
  pieStroke: string
}

export function getChartTheme(theme: Theme): ChartTheme {
  if (theme === 'light') {
    return {
      grid: 'rgba(107, 114, 128, 0.22)',
      axis: '#6b7280',
      tooltipBg: '#ffffff',
      tooltipBorder: '#e5e7eb',
      tooltipLabel: '#1f2937',
      lineStroke: '#c1121f',
      lineDot: '#dc2626',
      barStart: '#c1121f',
      barEnd: '#9b0f18',
      pieStroke: 'rgba(15, 23, 42, 0.08)',
    }
  }
  return {
    grid: 'rgba(156, 163, 175, 0.12)',
    axis: '#d1d5db',
    tooltipBg: 'rgba(43, 43, 43, 0.98)',
    tooltipBorder: '#4a4a4a',
    tooltipLabel: '#ffffff',
    lineStroke: '#00c2ff',
    lineDot: '#a78bfa',
    barStart: '#00c2ff',
    barEnd: '#8b5cf6',
    pieStroke: 'rgba(139, 92, 246, 0.14)',
  }
}
