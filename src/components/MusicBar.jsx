import { useEffect, useState } from 'react'
import { Music2, RotateCcw, RotateCw } from 'lucide-react'

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '--:--'
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`
}

export default function MusicBar() {
  const [track, setTrack] = useState(null)
  const [windowId, setWindowId] = useState(null)

  useEffect(() => {
    const extensionApi = globalThis.chrome
    if (!extensionApi?.runtime?.id || !extensionApi.tabs?.getCurrent) return undefined

    let activeWindowId = null
    const handleMessage = (message) => {
      if (message?.type !== 'music:state' || message.windowId !== activeWindowId) return
      setTrack(message.state)
    }

    extensionApi.runtime.onMessage.addListener(handleMessage)
    extensionApi.tabs.getCurrent((tab) => {
      if (!Number.isInteger(tab?.windowId)) return
      activeWindowId = tab.windowId
      setWindowId(activeWindowId)
      extensionApi.runtime.sendMessage(
        { type: 'music:get', windowId: activeWindowId },
        (response) => {
          if (extensionApi.runtime.lastError) {
            console.warn('[HomeTab] Unable to connect to the music player.', extensionApi.runtime.lastError)
            return
          }
          if (response?.state) setTrack(response.state)
        },
      )
    })

    return () => extensionApi.runtime.onMessage.removeListener(handleMessage)
  }, [])

  const sendControl = (action, value) => {
    const extensionApi = globalThis.chrome
    if (!track || !Number.isInteger(windowId) || !extensionApi?.runtime?.id) return

    extensionApi.runtime.sendMessage({
      type: 'music:control',
      windowId,
      tabId: track.tabId,
      action,
      value,
    })
  }

  if (!track) return null

  const duration = Number.isFinite(track.duration) ? track.duration : 0
  const progress = duration > 0 ? Math.min((track.currentTime / duration) * 100, 100) : 0

  return (
    <aside
      aria-label="Music player"
      className="fixed bottom-6 left-1/2 z-30 flex w-[min(420px,calc(100vw-2rem))] -translate-x-1/2 items-center gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container)_90%,transparent)] px-4 py-3 text-[var(--md-on-surface)] shadow-2xl backdrop-blur-xl"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]">
        {track.artwork ? (
          <img src={track.artwork} alt="" className="h-full w-full object-cover" />
        ) : (
          <Music2 className="h-5 w-5" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{track.title}</p>
        <p className="truncate text-xs text-[var(--md-on-surface-variant)]">
          {track.artist || track.source}
          {!track.isPlaying && <span> · Paused</span>}
        </p>
        <div className="mt-2 flex items-center gap-2 text-[10px] text-[var(--md-on-surface-variant)]">
          <span>{formatTime(track.currentTime)}</span>
          <input
            type="range"
            min="0"
            max={duration || 1}
            step="1"
            value={Math.min(track.currentTime, duration || 1)}
            aria-label="Seek through the current track"
            onChange={(event) => sendControl('seek', Number(event.target.value))}
            className="h-1 min-w-0 flex-1 cursor-pointer accent-[var(--md-primary)]"
            style={{ background: `linear-gradient(to right, var(--md-primary) ${progress}%, var(--md-surface-container-high) ${progress}%)` }}
          />
          <span>{formatTime(track.duration)}</span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => sendControl('skip', -10)}
          aria-label="Skip backward 10 seconds"
          title="Back 10 seconds"
          className="rounded-full p-2 text-[var(--md-on-surface-variant)] transition-colors hover:bg-[var(--md-surface-container-high)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => sendControl('skip', 10)}
          aria-label="Skip forward 10 seconds"
          title="Forward 10 seconds"
          className="rounded-full p-2 text-[var(--md-on-surface-variant)] transition-colors hover:bg-[var(--md-surface-container-high)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  )
}
