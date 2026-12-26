'use client'

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import type { ChartData } from './chartData'

export default function ChartBlock({ chart }: { chart: ChartData }) {
  const axes = (
    <>
      <CartesianGrid
        stroke="currentColor"
        strokeOpacity={0.12}
        vertical={false}
      />
      <XAxis dataKey="label" tick={{ fill: 'currentColor', fontSize: 11 }} />
      <YAxis tick={{ fill: 'currentColor', fontSize: 11 }} width={48} />
      <Tooltip
        contentStyle={{
          background: 'var(--background, #fff)',
          color: 'var(--foreground, #111)'
        }}
      />
    </>
  )
  return (
    <figure className="not-prose w-full min-w-0 rounded-lg border p-4">
      <figcaption className="mb-3 text-sm font-medium">
        {chart.title}
      </figcaption>
      <div aria-hidden="true" className="h-56 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          {chart.type === 'line' ? (
            <LineChart data={chart.data} accessibilityLayer={false}>
              {axes}
              <Line
                dataKey="value"
                stroke="currentColor"
                strokeWidth={2}
                isAnimationActive={false}
              />
            </LineChart>
          ) : (
            <BarChart data={chart.data} accessibilityLayer={false}>
              {axes}
              <Bar
                dataKey="value"
                fill="currentColor"
                isAnimationActive={false}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-xs">
        <summary className="cursor-pointer">View chart data</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left">
            <caption className="sr-only">{chart.title}</caption>
            <thead>
              <tr>
                <th scope="col">Label</th>
                <th scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              {chart.data.map((point, index) => (
                <tr key={index}>
                  <th scope="row" className="break-words font-normal">
                    {point.label}
                  </th>
                  <td>{point.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}
