export type ChartData = {
  type: 'line' | 'bar'
  title: string
  data: { label: string; value: number }[]
}

const MAX_CHART_LENGTH = 16_384
const MAX_POINTS = 120

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function validText(value: unknown, max: number): value is string {
  return (
    typeof value === 'string' && value.trim().length > 0 && value.length <= max
  )
}

export function parseChartData(source: string): ChartData | null {
  if (source.length > MAX_CHART_LENGTH) return null
  try {
    const chart: unknown = JSON.parse(source)
    if (
      !isRecord(chart) ||
      (chart.type !== 'line' && chart.type !== 'bar') ||
      !validText(chart.title, 120) ||
      !Array.isArray(chart.data) ||
      chart.data.length === 0 ||
      chart.data.length > MAX_POINTS
    )
      return null
    const data: ChartData['data'] = []
    for (const point of chart.data) {
      if (
        !isRecord(point) ||
        !validText(point.label, 80) ||
        typeof point.value !== 'number' ||
        !Number.isFinite(point.value) ||
        Math.abs(point.value) > 1e15
      )
        return null
      data.push({ label: point.label, value: point.value })
    }
    return { type: chart.type, title: chart.title, data }
  } catch {
    return null
  }
}

// Only recognize an explicitly marked, plain-text code block. Ordinary code,
// partially streamed JSON, and malformed chart payloads retain their fallback.
export function chartFromPre(node: unknown): ChartData | null {
  if (
    !isRecord(node) ||
    !Array.isArray(node.children) ||
    node.children.length !== 1
  )
    return null
  const code: unknown = node.children[0]
  if (
    !isRecord(code) ||
    code.type !== 'element' ||
    code.tagName !== 'code' ||
    !isRecord(code.properties) ||
    !Array.isArray(code.properties.className) ||
    !code.properties.className.includes('language-chart') ||
    !Array.isArray(code.children)
  )
    return null
  let source = ''
  for (const child of code.children) {
    if (
      !isRecord(child) ||
      child.type !== 'text' ||
      typeof child.value !== 'string'
    )
      return null
    source += child.value
    if (source.length > MAX_CHART_LENGTH) return null
  }
  return parseChartData(source)
}
