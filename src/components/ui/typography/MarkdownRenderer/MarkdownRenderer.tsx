import { type FC } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import ChartBlock from './ChartBlock'
import { chartFromPre } from './chartData'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize from 'rehype-sanitize'
import remarkGfm from 'remark-gfm'

import { cn } from '@/lib/utils'

import { type MarkdownRendererProps } from './types'
import { inlineComponents } from './inlineStyles'
import { components } from './styles'

const ChartPre: NonNullable<Components['pre']> = ({
  node,
  children,
  ...props
}) => {
  const chart = chartFromPre(node)
  return chart ? <ChartBlock chart={chart} /> : <pre {...props}>{children}</pre>
}

const MarkdownRenderer: FC<MarkdownRendererProps> = ({
  children,
  classname,
  inline = false
}) => (
  <ReactMarkdown
    className={cn(
      'prose prose-h1:text-xl dark:prose-invert flex w-full flex-col gap-y-5 rounded-lg',
      classname
    )}
    components={inline ? inlineComponents : { ...components, pre: ChartPre }}
    remarkPlugins={[remarkGfm]}
    rehypePlugins={[rehypeRaw, rehypeSanitize]}
  >
    {children}
  </ReactMarkdown>
)

export default MarkdownRenderer
