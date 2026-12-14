const mediaByTab = new Map()

function getWindowState(windowId) {
  const entries = [...mediaByTab.values()].filter((entry) => entry.windowId === windowId)
  entries.sort((left, right) => {
    if (left.isPlaying !== right.isPlaying) return left.isPlaying ? -1 : 1
    return right.updatedAt - left.updatedAt
  })
  return entries[0] ?? null
}

function broadcastState(windowId) {
  chrome.runtime.sendMessage(
    { type: 'music:state', windowId, state: getWindowState(windowId) },
    () => void chrome.runtime.lastError,
  )
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'music:report' && Number.isInteger(sender.tab?.id)) {
    const { id: tabId, windowId } = sender.tab
    if (!Number.isInteger(windowId)) return

    if (message.state) {
      mediaByTab.set(tabId, {
        ...message.state,
        tabId,
        windowId,
        updatedAt: Date.now(),
      })
    } else {
      mediaByTab.delete(tabId)
    }
    broadcastState(windowId)
    return
  }

  if (message?.type === 'music:get' && Number.isInteger(message.windowId)) {
    const { windowId } = message
    chrome.tabs.query({ windowId }, (tabs) => {
      for (const tab of tabs) {
        if (Number.isInteger(tab.id)) {
          chrome.tabs.sendMessage(tab.id, { type: 'music:scan' }, () => {
            void chrome.runtime.lastError
          })
        }
      }

      sendResponse({ state: getWindowState(windowId) })
    })
    return true
  }

  if (message?.type === 'music:control' && Number.isInteger(message.windowId)) {
    const state = getWindowState(message.windowId)
    if (!state || state.tabId !== message.tabId) {
      sendResponse({ error: 'The music source is no longer available.' })
      return
    }

    chrome.tabs.sendMessage(
      state.tabId,
      { type: 'music:control', action: message.action, value: message.value },
      () => {
        const error = chrome.runtime.lastError
        sendResponse(error ? { error: 'The music page is no longer available.' } : {})
      },
    )
    return true
  }
})

chrome.tabs.onRemoved.addListener((tabId) => {
  const state = mediaByTab.get(tabId)
  if (!state) return

  mediaByTab.delete(tabId)
  broadcastState(state.windowId)
})

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status !== 'loading') return

  const state = mediaByTab.get(tabId)
  if (!state) return

  mediaByTab.delete(tabId)
  broadcastState(state.windowId)
})
