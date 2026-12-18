import { useEffect, useMemo, useState } from 'react'
import { ArrowClockwise, ChatText } from '@phosphor-icons/react'
import { api, type AdminWhatsAppMessage, type AdminWhatsAppRecipient, type AdminWhatsAppMessageResult } from '@/lib/api'
import { Button, Notice, PageHeader, Panel } from '@/components/admin/ui'

const MAX_RECIPIENTS = 25
const formatDate = (value: string) => new Date(value).toLocaleString('en-KE')

export const AdminWhatsApp = () => {
  const [recipients, setRecipients] = useState<AdminWhatsAppRecipient[]>([])
  const [messages, setMessages] = useState<AdminWhatsAppMessage[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [text, setText] = useState('')
  const [requestId, setRequestId] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [results, setResults] = useState<AdminWhatsAppMessageResult[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const loadData = async () => {
    setError('')
    try {
      const [recipientResult, messageResult] = await Promise.all([
        api.admin.getWhatsAppRecipients(),
        api.admin.getWhatsAppMessages(),
      ])
      setRecipients(recipientResult.recipients)
      setMessages(messageResult.messages)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load WhatsApp data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const filteredRecipients = useMemo(() => {
    const query = search.trim().toLowerCase()
    return recipients.filter((recipient) =>
      !query ||
      recipient.name.toLowerCase().includes(query) ||
      recipient.email?.toLowerCase().includes(query) ||
      recipient.phone.includes(query)
    )
  }, [recipients, search])

  const toggleRecipient = (recipientId: string) => {
    setSelectedIds((current) => {
      const next = current.includes(recipientId)
        ? current.filter((id) => id !== recipientId)
        : current.length < MAX_RECIPIENTS
          ? [...current, recipientId]
          : current
      return next
    })
    setRequestId(null)
    setResults([])
    setConfirming(false)
  }

  const updateText = (value: string) => {
    setText(value)
    setRequestId(null)
    setResults([])
    setConfirming(false)
  }

  const reviewMessage = () => {
    setError('')
    setRequestId(crypto.randomUUID())
    setConfirming(true)
  }

  const sendMessage = async () => {
    if (!requestId) return
    setSending(true)
    setError('')
    try {
      const response = await api.admin.sendWhatsAppMessage({
        recipientIds: selectedIds,
        text,
        requestId,
      })
      setResults(response.results)
      const hasRetryableFailures = response.results.some((result) =>
        result.status === 'failed' && result.retryable
      )
      if (!hasRetryableFailures) {
        setSelectedIds([])
        setText('')
        setRequestId(null)
        setConfirming(false)
      }
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send WhatsApp messages.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="adm-rise">
      <PageHeader
        title="WhatsApp"
        description="Send a one-off message to selected parents who have opted in. All recipients are checked again before sending."
        actions={
          <Button variant="secondary" icon={ArrowClockwise} onClick={() => void loadData()} loading={loading}>
            Refresh
          </Button>
        }
      />

      {error && <div className="mb-5"><Notice tone="danger">{error}</Notice></div>}
      {results.length > 0 && (
        <div className="mb-5">
          <Notice>
            ReaWap accepted {results.filter((result) => result.status === 'queued').length} message(s) into its queue;
            {' '}{results.filter((result) => result.status === 'failed').length} failed. Delivery status may update later.
            {results.some((result) => result.status === 'failed' && result.retryable) && (
              <span className="mt-1 block">Retryable failures keep the same request key; retry below after the provider retry delay.</span>
            )}
          </Notice>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]">
        <Panel>
          <h2 className="mb-1 text-[18px] font-semibold">Choose recipients</h2>
          <p className="mb-4 text-[13px] text-adm-muted">
            Only opted-in parents with a valid WhatsApp number appear here. Select up to {MAX_RECIPIENTS} per send.
          </p>
          <label className="mb-3 block">
            <span className="sr-only">Search opted-in parents</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search parents by name, email or phone"
              className="w-full rounded-xl border border-adm-line bg-white px-3 py-2 text-[14px]"
            />
          </label>
          <p className="mb-2 text-[12px] text-adm-muted">
            {selectedIds.length} selected · {filteredRecipients.length} eligible parent(s)
          </p>
          <div className="max-h-[420px] overflow-y-auto rounded-xl border border-adm-line">
            {loading ? (
              <p className="p-4 text-[14px] text-adm-muted">Loading parents…</p>
            ) : filteredRecipients.length === 0 ? (
              <p className="p-4 text-[14px] text-adm-muted">No opted-in parents found.</p>
            ) : filteredRecipients.map((recipient) => {
              const checked = selectedIds.includes(recipient.id)
              const atLimit = selectedIds.length >= MAX_RECIPIENTS && !checked
              return (
                <label key={recipient.id} className="flex items-start gap-3 border-b border-adm-line p-3 last:border-b-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={atLimit}
                    onChange={() => toggleRecipient(recipient.id)}
                    className="mt-1 h-4 w-4 accent-gradia-deep"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-medium">{recipient.name}</span>
                    <span className="block truncate text-[12px] text-adm-muted">{recipient.phone} · {recipient.email}</span>
                  </span>
                </label>
              )
            })}
          </div>
        </Panel>

        <Panel>
          <h2 className="mb-1 text-[18px] font-semibold">Compose message</h2>
          <p className="mb-4 text-[13px] text-adm-muted">
            Write a message for the selected parents. Keep child learning details in the secure parent dashboard.
          </p>
          <label htmlFor="whatsapp-message" className="mb-2 block text-[13px] font-medium">Message</label>
          <textarea
            id="whatsapp-message"
            value={text}
            onChange={(event) => updateText(event.target.value)}
            maxLength={4096}
            rows={8}
            className="w-full resize-y rounded-xl border border-adm-line bg-white px-3 py-2 text-[14px]"
            placeholder="Type your announcement…"
          />
          <p className="mt-1 text-right text-[12px] text-adm-muted">{text.length}/4,096</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              icon={ChatText}
              disabled={!selectedIds.length || !text.trim() || text.length > 4096 || sending}
              onClick={reviewMessage}
            >
              Review recipients
            </Button>
            <span className="text-[12px] text-adm-muted">No broadcast-to-everyone option.</span>
          </div>

          {confirming && requestId && (
            <div className="mt-5 rounded-2xl border border-gradia-deep/20 bg-gradia-mint p-4">
              <h3 className="font-semibold">Confirm before sending</h3>
              <p className="mt-1 text-[13px] text-adm-muted">
                This will send one message to {selectedIds.length} selected parent(s).
              </p>
              <pre className="mt-3 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-white p-3 font-sans text-[14px]">
                {text.trim()}
              </pre>
              <div className="mt-3 max-h-28 overflow-y-auto text-[12px] text-adm-muted">
                {recipients.filter((recipient) => selectedIds.includes(recipient.id)).map((recipient) => (
                  <p key={recipient.id}>{recipient.name} · {recipient.phone}</p>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="secondary" disabled={sending} onClick={() => setConfirming(false)}>
                  Cancel
                </Button>
                <Button loading={sending} onClick={() => void sendMessage()}>
                  {sending
                    ? 'Sending…'
                    : results.some((result) => result.status === 'failed' && result.retryable)
                      ? 'Retry with same request'
                      : `Send to ${selectedIds.length} parent(s)`}
                </Button>
              </div>
            </div>
          )}
        </Panel>
      </div>

      <Panel className="mt-5">
        <h2 className="mb-3 text-[18px] font-semibold">Recent admin messages</h2>
        {messages.length === 0 ? (
          <p className="text-[14px] text-adm-muted">No admin messages sent yet.</p>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => (
              <article key={message.id} className="rounded-xl border border-adm-line p-3">
                <div className="flex flex-wrap justify-between gap-2 text-[12px] text-adm-muted">
                  <span>{message.recipientPhone}</span>
                  <span>{message.status} · {formatDate(message.createdAt)}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words text-[14px]">{message.body}</p>
                {message.errorMessage && <p className="mt-2 text-[12px] text-deep-coral">{message.errorMessage}</p>}
              </article>
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}

export default AdminWhatsApp
