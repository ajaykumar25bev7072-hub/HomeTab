/**
 * HomeTab link preview badge.
 *
 * A small content script with zero dependencies. It adds a "Preview" pill
 * next to links to documents (.pdf, .doc, .docx, .ppt, .pptx, .xls, .xlsx,
 * .csv). A click on the pill opens a new HomeTab tab with the file in the
 * file viewer.
 */

(function () {
  'use strict';

  var PILL_CLASS = 'hometab-preview-pill'
  var STYLE_ID = 'hometab-preview-pill-style'
  var LINK_PATTERN = /\.(pdf|docx?|pptx?|xlsx?|csv)$/i

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return

    var style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent =
      '.' + PILL_CLASS + '{' +
        'all:initial;' +
        'display:inline-flex;align-items:center;justify-content:center;' +
        'margin:0 0 0 6px;padding:1px 8px;' +
        'border:1px solid rgba(255,255,255,0.22);border-radius:999px;' +
        'background:#090d16;color:#f8fafc;' +
        'font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
        'font-size:11px;font-weight:600;line-height:1.6;letter-spacing:0.01em;' +
        'text-decoration:none;text-transform:none;white-space:nowrap;' +
        'vertical-align:middle;cursor:pointer;' +
        'box-shadow:0 1px 6px rgba(0,0,0,0.45);' +
        'transition:background 120ms ease,border-color 120ms ease;' +
      '}' +
      '.' + PILL_CLASS + ':hover{' +
        'background:#1e293b;border-color:rgba(255,255,255,0.42);' +
      '}' +
      '.' + PILL_CLASS + ':focus-visible{' +
        'outline:2px solid #93c5fd;outline-offset:1px;' +
      '}'
    ;(document.head || document.documentElement).appendChild(style)
  }

  /** Returns the anchor URL when it points to a document, or null. */
  function getDocumentUrl(anchor) {
    var rawHref = anchor.getAttribute('href')
    if (!rawHref) return null
    if (/^\s*javascript:/i.test(rawHref)) return null

    var url
    try {
      url = new URL(anchor.href, window.location.href)
    } catch {
      return null
    }

    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (!LINK_PATTERN.test(url.pathname)) return null

    return url.href
  }

  function hasBadge(anchor) {
    if (anchor.getAttribute('data-hometab-preview') === '1') return true
    var next = anchor.nextElementSibling
    return Boolean(next && next.classList && next.classList.contains(PILL_CLASS))
  }

  function openInHomeTab(url) {
    var target = 'index.html?previewUrl=' + encodeURIComponent(url)
    var extensionUrl =
      typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL
        ? chrome.runtime.getURL(target)
        : target

    window.open(extensionUrl, '_blank', 'noopener,noreferrer')
  }

  function addBadge(anchor, url) {
    if (hasBadge(anchor)) return

    var pill = document.createElement('button')
    pill.type = 'button'
    pill.className = PILL_CLASS
    pill.textContent = 'Preview'
    pill.title = 'Preview this document in HomeTab'
    pill.setAttribute('aria-label', 'Preview this document in HomeTab')
    pill.addEventListener('click', function (event) {
      event.preventDefault()
      event.stopPropagation()
      openInHomeTab(url)
    })

    anchor.setAttribute('data-hometab-preview', '1')
    anchor.insertAdjacentElement('afterend', pill)
  }

  function scan(root) {
    var scope = root && root.querySelectorAll ? root : document
    var anchors = scope.querySelectorAll('a[href]')
    for (var i = 0; i < anchors.length; i++) {
      var anchor = anchors[i]
      if (hasBadge(anchor)) continue
      var url = getDocumentUrl(anchor)
      if (url) addBadge(anchor, url)
    }
  }

  var pending = false
  function scheduleScan() {
    if (pending) return
    pending = true
    window.setTimeout(function () {
      pending = false
      scan(document)
    }, 200)
  }

  function start() {
    injectStyle()
    scan(document)

    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        if (mutations[i].addedNodes.length > 0) {
          scheduleScan()
          return
        }
      }
    })

    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true })
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true })
  } else {
    start()
  }
})()
