import test from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import ReactMarkdown from 'react-markdown'
import { renderToStaticMarkup } from 'react-dom/server'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize from 'rehype-sanitize'
import {
  parseChartData,
  chartFromPre
} from '../src/components/ui/typography/MarkdownRenderer/chartData.ts'

const data = [
  { label: 'January', value: 12 },
  { label: 'February', value: -3 }
]
const example = { type: 'line', title: 'Monthly totals', data }
const fence = (language, value) => '```' + language + '\n' + value + '\n```'

test('accepts line and bar data and preserves zeros and negative numbers', () => {
  assert.deepEqual(parseChartData(JSON.stringify(example)), example)
  const bar = { type: 'bar', title: 'Zero', data: [{ label: 'A', value: 0 }] }
  assert.deepEqual(parseChartData(JSON.stringify(bar)), bar)
})

test('rejects invalid or oversized payloads without throwing', () => {
  for (const value of [
    null,
    [],
    { ...example, type: 'pie' },
    { ...example, title: '' },
    { ...example, data: [] },
    { ...example, data: Array(121).fill(data[0]) },
    { ...example, data: [{ label: 'A', value: '5' }] },
    { ...example, data: [{ label: '', value: 3 }] },
    { ...example, data: [{ label: 'A', value: 1e16 }] }
  ]) {
    assert.equal(parseChartData(JSON.stringify(value)), null)
  }
  assert.equal(parseChartData('{'), null)
  assert.equal(
    parseChartData(
      '{"type":"line","title":"Oversized","data":[{"label":"A","value":1e309}]}'
    ),
    null
  )
  assert.equal(parseChartData(' '.repeat(16385)), null)
})

test('ignores extra input fields and never interprets a title as HTML', () => {
  const value = parseChartData(
    JSON.stringify({
      ...example,
      title: '<script>alert(1)</script>',
      extra: 'ignored'
    })
  )
  assert.equal(value.title, '<script>alert(1)</script>')
  assert.equal(Object.hasOwn(value, 'extra'), false)
})

test('markdown sanitization preserves the chart opt-in and ordinary code falls back', () => {
  const render = (value) =>
    renderToStaticMarkup(
      React.createElement(
        ReactMarkdown,
        {
          rehypePlugins: [rehypeRaw, rehypeSanitize],
          components: {
            pre: ({ node, children }) => {
              const chart = chartFromPre(node)
              return chart
                ? React.createElement('figure', null, chart.title)
                : React.createElement('pre', null, children)
            }
          }
        },
        value
      )
    )
  assert.match(
    render(fence('chart', JSON.stringify(example))),
    /<figure>Monthly totals<\/figure>/
  )
  assert.match(render(fence('chart', '{')), /<pre>/)
  assert.match(render(fence('json', JSON.stringify(example))), /<pre>/)
  assert.match(
    render(
      fence(
        'chart',
        JSON.stringify({ ...example, title: '<script>bad</script>' })
      )
    ),
    /&lt;script&gt;/
  )
})
