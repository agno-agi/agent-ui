import { useCallback } from 'react'
import { getSessionAPI, getAllSessionsAPI } from '@/api/os'
import { useStore } from '../store'
import { toast } from 'sonner'
import { ChatMessage, ToolCall, ReasoningMessage, SessionRun } from '@/types/os'
import { getJsonMarkdown } from '@/lib/utils'

const getRunTimestamp = (createdAt: SessionRun['created_at']) => {
  const timestamp =
    typeof createdAt === 'string' ? Date.parse(createdAt) / 1000 : createdAt
  return typeof timestamp === 'number' && Number.isFinite(timestamp)
    ? timestamp
    : Infinity
}

const formatRunContent = (content: unknown) => {
  if (Array.isArray(content)) {
    return content
      .filter((item) => item?.type === 'text')
      .map((item) => item.text)
      .join(' ')
  }
  if (typeof content === 'string') return content
  return content == null ? '' : getJsonMarkdown(content)
}

interface LoaderArgs {
  entityType: 'agent' | 'team' | null
  agentId?: string | null
  teamId?: string | null
  dbId: string | null
}

const useSessionLoader = () => {
  const setMessages = useStore((state) => state.setMessages)
  const selectedEndpoint = useStore((state) => state.selectedEndpoint)
  const authToken = useStore((state) => state.authToken)
  const setIsSessionsLoading = useStore((state) => state.setIsSessionsLoading)
  const setSessionsData = useStore((state) => state.setSessionsData)

  const getSessions = useCallback(
    async ({ entityType, agentId, teamId, dbId }: LoaderArgs) => {
      const selectedId = entityType === 'agent' ? agentId : teamId
      if (!selectedEndpoint || !entityType || !selectedId || !dbId) return

      try {
        setIsSessionsLoading(true)

        const sessions = await getAllSessionsAPI(
          selectedEndpoint,
          entityType,
          selectedId,
          dbId,
          authToken
        )
        setSessionsData(sessions.data ?? [])
      } catch {
        toast.error('Error loading sessions')
        setSessionsData([])
      } finally {
        setIsSessionsLoading(false)
      }
    },
    [selectedEndpoint, authToken, setSessionsData, setIsSessionsLoading]
  )

  const getSession = useCallback(
    async (
      { entityType, agentId, teamId, dbId }: LoaderArgs,
      sessionId: string
    ) => {
      const selectedId = entityType === 'agent' ? agentId : teamId
      if (
        !selectedEndpoint ||
        !sessionId ||
        !entityType ||
        !selectedId ||
        !dbId
      )
        return

      try {
        const response = await getSessionAPI(
          selectedEndpoint,
          entityType,
          sessionId,
          dbId,
          authToken
        )
        if (!Array.isArray(response)) return

        const runs = response.filter((run): run is SessionRun => run != null)
        // Member runs are internal to the delegation tool call.
        const visibleRuns =
          entityType === 'team'
            ? runs
                .filter((run) => !run.parent_run_id)
                .sort(
                  (a, b) =>
                    getRunTimestamp(a.created_at) -
                    getRunTimestamp(b.created_at)
                )
            : runs

        const messagesFor = visibleRuns.flatMap<ChatMessage>((run) => {
          const timestamp = getRunTimestamp(run.created_at)
          const createdAt = Number.isFinite(timestamp) ? timestamp : 0

          const toolCalls = [
            ...(run.tools ?? []),
            ...(run.extra_data?.reasoning_messages ?? []).reduce(
              (acc: ToolCall[], msg: ReasoningMessage) => {
                if (msg.role === 'tool') {
                  acc.push({
                    role: msg.role,
                    content: msg.content,
                    tool_call_id: msg.tool_call_id ?? '',
                    tool_name: msg.tool_name ?? '',
                    tool_args: msg.tool_args ?? {},
                    tool_call_error: msg.tool_call_error ?? false,
                    metrics: msg.metrics ?? { time: 0 },
                    created_at: msg.created_at ?? Math.floor(Date.now() / 1000)
                  })
                }
                return acc
              },
              []
            )
          ]

          return [
            {
              role: 'user',
              content: formatRunContent(run.run_input),
              created_at: createdAt
            },
            {
              role: 'agent',
              content: formatRunContent(run.content),
              tool_calls: toolCalls.length > 0 ? toolCalls : undefined,
              extra_data: run.extra_data,
              images: run.images,
              videos: run.videos,
              audio: run.audio,
              response_audio: run.response_audio,
              created_at: createdAt
            }
          ]
        })

        setMessages(messagesFor)
        return messagesFor
      } catch {
        return null
      }
    },
    [selectedEndpoint, authToken, setMessages]
  )

  return { getSession, getSessions }
}

export default useSessionLoader
