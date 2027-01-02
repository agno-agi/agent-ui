'use client'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { TextArea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { useStore } from '@/store'
import useAIChatStreamHandler from '@/hooks/useAIStreamHandler'
import { useQueryState } from 'nuqs'
import Icon from '@/components/ui/icon'

const ChatInput = () => {
  const { chatInputRef, selectedEndpoint, authToken, mode, isStreaming } =
    useStore()

  const { handleStreamResponse } = useAIChatStreamHandler()
  const [selectedAgent] = useQueryState('agent')
  const [teamId] = useQueryState('team')
  const [sessionId] = useQueryState('session')
  const [inputMessage, setInputMessage] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const fileInput = useRef<HTMLInputElement>(null)
  const recipient = mode === 'team' ? teamId : selectedAgent
  const canSend = !!recipient && !!inputMessage.trim() && !isStreaming

  // Never carry a pending upload into another account or conversation.
  useEffect(() => {
    setFiles([])
  }, [selectedEndpoint, authToken, mode, recipient, sessionId])

  const handleSubmit = async () => {
    if (!canSend) return

    const formData = new FormData()
    formData.append('message', inputMessage)
    files.forEach((file) => formData.append('files', file))
    setInputMessage('')
    setFiles([])

    try {
      await handleStreamResponse(formData)
    } catch (error) {
      toast.error(
        `Error in handleSubmit: ${
          error instanceof Error ? error.message : String(error)
        }`
      )
    }
  }

  return (
    <div className="relative mx-auto mb-1 flex w-full max-w-2xl flex-wrap items-end justify-center gap-2 font-geist">
      {files.length > 0 && (
        <ul
          aria-label="Attachments"
          className="flex max-h-24 w-full flex-wrap gap-2 overflow-y-auto"
        >
          {files.map((file, index) => (
            <li
              key={index}
              className="flex max-w-full items-center gap-1 rounded-lg bg-primaryAccent pl-3 text-sm"
            >
              <span className="truncate" title={file.name}>
                {file.name}
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${file.name}`}
                onClick={() =>
                  setFiles((prev) => prev.filter((_, i) => i !== index))
                }
              >
                <Icon type="x" size="xs" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <input
        ref={fileInput}
        type="file"
        multiple
        hidden
        accept="image/*,audio/*,video/*"
        onChange={(event) => {
          const selected = Array.from(event.target.files ?? [])
          setFiles((prev) => [...prev, ...selected])
          event.target.value = ''
        }}
      />
      <Button
        variant="ghost"
        size="icon"
        className="rounded-xl bg-primaryAccent p-5"
        aria-label="Attach files"
        title="Attach images, audio or video"
        disabled={!recipient || isStreaming}
        onClick={() => fileInput.current?.click()}
      >
        <Icon type="paperclip" />
      </Button>
      <TextArea
        placeholder={'Ask anything'}
        value={inputMessage}
        onChange={(e) => setInputMessage(e.target.value)}
        onKeyDown={(e) => {
          if (
            e.key === 'Enter' &&
            !e.nativeEvent.isComposing &&
            !e.shiftKey &&
            !isStreaming
          ) {
            e.preventDefault()
            handleSubmit()
          }
        }}
        className="min-w-0 flex-1 border border-accent bg-primaryAccent px-4 text-sm text-primary focus:border-accent"
        disabled={!recipient}
        ref={chatInputRef}
      />
      <Button
        onClick={handleSubmit}
        disabled={!canSend}
        aria-label="Send message"
        size="icon"
        className="rounded-xl bg-primary p-5 text-primaryAccent"
      >
        <Icon type="send" color="primaryAccent" />
      </Button>
    </div>
  )
}

export default ChatInput
