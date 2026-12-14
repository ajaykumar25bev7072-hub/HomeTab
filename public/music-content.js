let lastMedia = null
let lastReport = ''

function getMedia() {
  const media = [...document.querySelectorAll('audio, video')]
  const playing = media.find((element) => !element.paused && !element.ended)
  if (playing) return playing

  if (lastMedia && !lastMedia.ended && media.includes(lastMedia)) return lastMedia
  return media.find((element) => element.currentSrc && !element.ended) ?? null
}

function getMediaState(element) {
  const metadata = navigator.mediaSession?.metadata
  const duration = Number.isFinite(element.duration) ? element.duration : null
  const artwork = metadata?.artwork?.find((item) => item.src)?.src ?? ''

  return {
    title: metadata?.title || document.title || 'Unknown track',
    artist: metadata?.artist || new URL(location.href).hostname,
    artwork,
    currentTime: Number.isFinite(element.currentTime) ? element.currentTime : 0,
    duration,
    isPlaying: !element.paused && !element.ended,
    source: new URL(location.href).hostname.replace(/^www\./, ''),
  }
}

function reportMedia() {
  const element = getMedia()
  if (!element) {
    lastMedia = null
    if (lastReport) {
      lastReport = ''
      chrome.runtime.sendMessage({ type: 'music:report', state: null }, () => {
        void chrome.runtime.lastError
      })
    }
    return
  }

  lastMedia = element
  const state = getMediaState(element)
  const serialized = JSON.stringify(state)
  if (serialized === lastReport) return

  lastReport = serialized
  chrome.runtime.sendMessage({ type: 'music:report', state }, () => {
    void chrome.runtime.lastError
  })
}

function handleControl(message) {
  const element = getMedia()
  if (!element) return

  if (message.action === 'seek') {
    const target = Number(message.value)
    if (Number.isFinite(target)) {
      element.currentTime = Math.max(0, Math.min(target, Number.isFinite(element.duration) ? element.duration : target))
    }
  }

  if (message.action === 'skip') {
    const offset = Number(message.value)
    if (Number.isFinite(offset)) {
      const end = Number.isFinite(element.duration) ? element.duration : Number.POSITIVE_INFINITY
      element.currentTime = Math.max(0, Math.min(element.currentTime + offset, end))
    }
  }

  reportMedia()
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'music:scan') {
    reportMedia()
    sendResponse({})
  }

  if (message?.type === 'music:control') {
    handleControl(message)
    sendResponse({})
  }
})

setInterval(reportMedia, 1000)
