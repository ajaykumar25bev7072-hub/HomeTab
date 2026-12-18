import { useCallback, useEffect, useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import {
  Check,
  Copy,
  FileText,
  Link2,
  X,
} from 'lucide-react'

const TEXT_EXTENSIONS = new Set([
  'txt',
  'md',
  'json',
  'js',
  'jsx',
  'ts',
  'tsx',
  'py',
  'c',
  'cpp',
  'h',
  'html',
  'css',
  'xml',
  'log',
])

const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'bmp', 'svg'])

/** Office formats that the Google Docs Viewer can show in an iframe. */
const REMOTE_OFFICE_EXTENSIONS = new Set([
  'docx',
  'doc',
  'pptx',
  'ppt',
  'xlsx',
  'xls',
])

/** Fixed slide size used by the PPTX renderer before responsive scaling. */
const PPTX_WIDTH = 960
const PPTX_HEIGHT = 540

function getExtension(fileName) {
  const lastDot = fileName.lastIndexOf('.')
  return lastDot < 0 ? '' : fileName.slice(lastDot + 1).toLowerCase()
}

function formatFileSize(size) {
  if (size < 1024) return `${size} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let value = size / 1024
  let unitIndex = 0

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex += 1
  }

  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unitIndex]}`
}

function readAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
    reader.onerror = () => reject(reader.error || new Error('Unable to read this file.'))
    reader.readAsText(file)
  })
}

function getCellText(value) {
  if (value == null) return ''
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? '' : value.toLocaleDateString()
  }
  return String(value)
}

/** Removes the file extension from a name. */
function stripExtension(fileName) {
  const lastDot = fileName.lastIndexOf('.')
  return lastDot <= 0 ? fileName : fileName.slice(0, lastDot)
}

/**
 * Splits CSV text into rows of cells. Handles quoted cells, escaped quotes
 * (""), embedded commas and both LF and CRLF line endings.
 */
function parseCsv(text) {
  const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text
  const rows = []
  let row = []
  let cell = ''
  let inQuotes = false

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]

    if (inQuotes) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          cell += '"'
          index += 1
        } else {
          inQuotes = false
        }
      } else {
        cell += char
      }
      continue
    }

    if (char === '"') {
      inQuotes = true
    } else if (char === ',') {
      row.push(cell)
      cell = ''
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[index + 1] === '\n') index += 1
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else {
      cell += char
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }

  // Drop rows that are fully empty, such as trailing blank lines.
  return rows.filter((cells) => cells.some((value) => value.trim() !== ''))
}

/**
 * Checks a typed link. Returns a viewer target for a PDF, an image or an
 * Office document, or an error message for anything else.
 */
function readRemoteLink(rawValue) {
  const raw = rawValue.trim()
  if (!raw) return { error: 'Paste a link first.' }

  let parsedUrl
  try {
    parsedUrl = new URL(raw)
  } catch {
    return { error: 'This is not a valid link.' }
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return { error: 'Only http and https links work.' }
  }

  const extension = getExtension(parsedUrl.pathname)
  const isPdf = extension === 'pdf'
  const isImage = IMAGE_EXTENSIONS.has(extension)
  const isOffice = REMOTE_OFFICE_EXTENSIONS.has(extension)

  if (!isPdf && !isImage && !isOffice) {
    return { error: 'This link is not a PDF, an image or an Office document.' }
  }

  const rawName = parsedUrl.pathname.split('/').filter(Boolean).pop() || 'Linked file'
  let name
  try {
    name = decodeURIComponent(rawName)
  } catch {
    name = rawName
  }

  let kind = 'embed'
  let type = 'application/octet-stream'
  if (isPdf) {
    kind = 'pdf'
    type = 'application/pdf'
  } else if (isImage) {
    kind = 'image'
    type = `image/${extension === 'jpg' ? 'jpeg' : extension}`
  } else if (extension === 'docx') {
    type = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  } else if (extension === 'pptx') {
    type = 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  } else if (extension === 'xlsx') {
    type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  }

  return {
    url: parsedUrl.href,
    kind,
    file: {
      name,
      // A remote file has no local size, so the header shows the type only.
      size: null,
      type,
    },
  }
}

/** The Google Docs Viewer URL for a remote Office document. */
function getGoogleViewerUrl(url) {
  return `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`
}

export default function FileViewerModal({
  isOpen,
  onClose,
  initialFile = null,
  initialUrl = '',
}) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState({ kind: 'empty' })
  const [activeSheet, setActiveSheet] = useState('')
  const [copied, setCopied] = useState(false)
  const [objectUrl, setObjectUrl] = useState('')
  const [urlInput, setUrlInput] = useState('')
  const [urlError, setUrlError] = useState('')
  const docxContainerRef = useRef(null)
  const pptxContainerRef = useRef(null)
  const pptxPreviewerRef = useRef(null)
  const processingIdRef = useRef(0)
  const handledUrlRef = useRef('')

  /** Destroys the live PPTX renderer and clears its DOM node. */
  const cleanupPptx = useCallback(() => {
    const previewer = pptxPreviewerRef.current
    pptxPreviewerRef.current = null

    if (previewer) {
      try {
        previewer.destroy?.()
      } catch {
        // Ignore cleanup errors from a half-rendered deck.
      }
    }

    if (pptxContainerRef.current) pptxContainerRef.current.replaceChildren()
  }, [])

  const processFile = useCallback(
    async (nextFile) => {
      if (!nextFile) return

      const processingId = ++processingIdRef.current
      const extension = getExtension(nextFile.name)
      const mimeType = nextFile.type || 'application/octet-stream'
      cleanupPptx()
      setFile(nextFile)
      setPreview({ kind: 'loading' })
      setActiveSheet('')
      setCopied(false)
      setUrlError('')
      setObjectUrl(URL.createObjectURL(nextFile))

      const isCurrentRequest = () => processingId === processingIdRef.current

      try {
        if (extension === 'pdf' || mimeType === 'application/pdf') {
          setPreview({ kind: 'pdf' })
          return
        }

        if (extension === 'docx') {
          const [docxPreview, arrayBuffer] = await Promise.all([
            import('docx-preview'),
            nextFile.arrayBuffer(),
          ])
          if (!isCurrentRequest()) return

          const container = docxContainerRef.current
          if (!container) throw new Error('The document preview is not available.')
          container.replaceChildren()
          await docxPreview.renderAsync(arrayBuffer, container)
          if (isCurrentRequest()) setPreview({ kind: 'docx' })
          return
        }

        if (extension === 'pptx') {
          const [pptxModule, arrayBuffer] = await Promise.all([
            import('pptx-preview'),
            nextFile.arrayBuffer(),
          ])
          if (!isCurrentRequest()) return

          const container = pptxContainerRef.current
          if (!container) throw new Error('The presentation preview is not available.')
          container.replaceChildren()

          const previewer = pptxModule.init(container, {
            width: PPTX_WIDTH,
            height: PPTX_HEIGHT,
          })
          await previewer.preview(arrayBuffer)

          if (!isCurrentRequest()) {
            try {
              previewer.destroy?.()
            } catch {
              // Ignore cleanup errors from a stale deck.
            }
            container.replaceChildren()
            return
          }

          pptxPreviewerRef.current = previewer
          setPreview({ kind: 'powerpoint' })
          return
        }

        if (extension === 'xlsx') {
          const excelModule = await import('read-excel-file/browser')
          if (!isCurrentRequest()) return

          const workbookSheets = await excelModule.default(nextFile)
          if (!isCurrentRequest()) return

          const sheets = workbookSheets.map((sheet) => ({
            name: sheet.sheet,
            rows: sheet.data,
          }))
          setActiveSheet(sheets[0]?.name ?? '')
          setPreview({ kind: 'spreadsheet', sheets })
          return
        }

        if (extension === 'csv') {
          const rawText = await readAsText(nextFile)
          if (!isCurrentRequest()) return

          const rows = parseCsv(rawText)
          const sheetName = stripExtension(nextFile.name) || 'Sheet 1'
          setActiveSheet(sheetName)
          setPreview({ kind: 'spreadsheet', sheets: [{ name: sheetName, rows }] })
          return
        }

        if (extension === 'xls') {
          setPreview({
            kind: 'error',
            message: 'Legacy .xls files are not supported. Save the file as .xlsx to preview it.',
          })
          return
        }

        if (
          mimeType.startsWith('image/') ||
          mimeType.startsWith('audio/') ||
          mimeType.startsWith('video/')
        ) {
          setPreview({ kind: 'media', mediaType: mimeType.split('/')[0] })
          return
        }

        if (TEXT_EXTENSIONS.has(extension)) {
          const rawText = await readAsText(nextFile)
          if (!isCurrentRequest()) return

          let text = rawText
          if (extension === 'json') {
            try {
              text = JSON.stringify(JSON.parse(rawText), null, 2)
            } catch {
              text = rawText
            }
          }
          setPreview({ kind: 'text', text })
          return
        }

        setPreview({ kind: 'fallback' })
      } catch (error) {
        if (isCurrentRequest()) {
          setPreview({
            kind: 'error',
            message: error instanceof Error ? error.message : 'Unable to preview this file.',
          })
        }
      }
    },
    [cleanupPptx],
  )

  const openRemoteTarget = useCallback(
    (target) => {
      processingIdRef.current += 1
      cleanupPptx()
      setUrlError('')
      setFile(target.file)
      setActiveSheet('')
      setCopied(false)
      if (docxContainerRef.current) docxContainerRef.current.replaceChildren()

      if (target.kind === 'pdf') {
        // No copy is made: the browser loads the link itself.
        setObjectUrl(target.url)
        setPreview({ kind: 'pdf' })
        return
      }

      if (target.kind === 'image') {
        setObjectUrl(target.url)
        setPreview({ kind: 'media', mediaType: 'image' })
        return
      }

      setObjectUrl(getGoogleViewerUrl(target.url))
      setPreview({ kind: 'embed' })
    },
    [cleanupPptx],
  )

  const onDrop = useCallback(
    (acceptedFiles) => processFile(acceptedFiles[0]),
    [processFile],
  )
  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    multiple: false,
    noClick: false,
    noKeyboard: false,
  })

  // A file dropped on the page arrives here as a prop, so open it right away.
  // The load waits one tick, so the modal paints its loading state first.
  useEffect(() => {
    if (!isOpen || !initialFile) return undefined
    const timer = window.setTimeout(() => processFile(initialFile), 0)
    return () => window.clearTimeout(timer)
  }, [isOpen, initialFile, processFile])

  // A link from the page badge or a `?previewUrl=` query opens here.
  useEffect(() => {
    if (!isOpen || initialFile || !initialUrl) return undefined
    if (handledUrlRef.current === initialUrl) return undefined

    const timer = window.setTimeout(() => {
      const target = readRemoteLink(initialUrl)
      if (target.error) {
        setUrlError(target.error)
        setPreview({ kind: 'empty' })
        return
      }
      handledUrlRef.current = initialUrl
      openRemoteTarget(target)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [isOpen, initialFile, initialUrl, openRemoteTarget])

  useEffect(() => {
    if (!objectUrl) return undefined
    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [objectUrl])

  // Free the PPTX renderer when the modal unmounts.
  useEffect(() => () => cleanupPptx(), [cleanupPptx])

  // Scale the 960×540 deck down so it fits the modal on smaller screens.
  useEffect(() => {
    if (!isOpen || preview.kind !== 'powerpoint') return undefined
    const container = pptxContainerRef.current
    if (!container) return undefined

    const applyScale = () => {
      const wrapper = container.querySelector('.pptx-preview-wrapper')
      if (!(wrapper instanceof HTMLElement)) return
      const available = container.clientWidth
      const scale = Math.min(1, Math.max(0.3, (available - 8) / PPTX_WIDTH))
      wrapper.style.zoom = String(scale)
    }

    applyScale()
    const observer = new ResizeObserver(applyScale)
    observer.observe(container)
    return () => observer.disconnect()
  }, [isOpen, preview.kind])

  const closeViewer = useCallback(() => {
    processingIdRef.current += 1
    handledUrlRef.current = ''
    cleanupPptx()
    setFile(null)
    setPreview({ kind: 'empty' })
    setObjectUrl('')
    setActiveSheet('')
    setCopied(false)
    setUrlInput('')
    setUrlError('')
    if (docxContainerRef.current) docxContainerRef.current.replaceChildren()
    onClose?.()
  }, [cleanupPptx, onClose])

  // Escape closes the viewer.
  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeViewer()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, closeViewer])

  const openRemoteLink = (event) => {
    event.preventDefault()
    const target = readRemoteLink(urlInput)
    if (target.error) {
      setUrlError(target.error)
      return
    }
    openRemoteTarget(target)
  }

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(preview.text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setPreview((current) => ({
        ...current,
        copyError: 'Clipboard access was denied by the browser.',
      }))
    }
  }

  if (!isOpen) return null

  const handleBackdropMouseDown = (event) => {
    if (event.target === event.currentTarget) closeViewer()
  }
  const currentSheet =
    preview.kind === 'spreadsheet'
      ? preview.sheets.find((sheet) => sheet.name === activeSheet)
      : null
  const fileExtension = file ? getExtension(file.name) : ''
  const isPptxActive =
    preview.kind === 'powerpoint' || (preview.kind === 'loading' && fileExtension === 'pptx')
  // A link click must never open the file picker from the dropzone behind it.
  const stopDropzoneClick = (event) => event.stopPropagation()

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={handleBackdropMouseDown}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={file ? `File viewer: ${file.name}` : 'File viewer'}
        className="m3-glass flex h-[84vh] max-h-[900px] w-[92vw] max-w-5xl flex-col overflow-hidden rounded-[28px] text-[var(--md-on-surface)] shadow-2xl"
      >
        <header className="flex shrink-0 items-center gap-3 border-b border-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)] px-5 py-4 sm:px-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-medium">
              {file ? file.name : 'Universal File Viewer'}
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)]">
              {file
                ? `${file.size == null ? 'Linked file' : formatFileSize(file.size)} · ${
                    file.type || 'Unknown file type'
                  }`
                : 'Preview files locally in your browser'}
            </p>
          </div>
          {file && (
            <button
              type="button"
              onClick={open}
              className="hidden shrink-0 rounded-full bg-[var(--md-primary-container)] px-4 py-2 text-sm font-medium text-[var(--md-on-primary-container)] transition hover:brightness-110 sm:inline-flex"
            >
              Open Another File
            </button>
          )}
          {file && (
            <button
              type="button"
              onClick={open}
              aria-label="Open another file"
              title="Open another file"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] transition hover:brightness-110 sm:hidden"
            >
              <FileText className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={closeViewer}
            aria-label="Close file viewer"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] transition hover:bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] hover:text-[var(--md-on-surface)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <input {...getInputProps()} />
        </header>

        {!file ? (
          <div
            {...getRootProps()}
            className="m-5 flex min-h-0 flex-1 cursor-pointer flex-col items-center justify-center gap-4 overflow-y-auto rounded-[24px] border-2 border-dashed border-[color-mix(in_srgb,var(--md-primary)_45%,transparent)] bg-[color-mix(in_srgb,var(--md-primary-container)_28%,transparent)] px-6 py-8 text-center transition hover:bg-[color-mix(in_srgb,var(--md-primary-container)_42%,transparent)]"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]">
              <FileText className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-medium">Drop a file to preview</p>
              <p className="mt-1 text-sm text-[var(--md-on-surface-variant)]">
                or click to browse · Files stay on your device
              </p>
            </div>

            <form
              onSubmit={openRemoteLink}
              onClick={stopDropzoneClick}
              onMouseDown={stopDropzoneClick}
              className="flex w-full max-w-xl flex-col items-center gap-2 sm:flex-row"
            >
              <label htmlFor="file-viewer-url" className="sr-only">
                Direct PDF, image or Office document URL
              </label>
              <div className="m3-glass flex h-12 w-full flex-1 items-center gap-2 rounded-full px-4">
                <Link2
                  className="h-4 w-4 shrink-0 text-[var(--md-on-surface-variant)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <input
                  id="file-viewer-url"
                  type="text"
                  inputMode="url"
                  autoComplete="off"
                  spellCheck={false}
                  value={urlInput}
                  onChange={(event) => {
                    setUrlInput(event.target.value)
                    if (urlError) setUrlError('')
                  }}
                  placeholder="Or paste a direct file link..."
                  className="h-full w-full bg-transparent text-sm text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-12 shrink-0 rounded-full bg-[var(--md-primary-container)] px-6 text-sm font-medium text-[var(--md-on-primary-container)] transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50"
              >
                Preview
              </button>
            </form>

            {urlError && (
              <p role="alert" className="text-sm text-rose-400">
                {urlError}
              </p>
            )}
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col p-4 sm:p-5">
            <div
              ref={docxContainerRef}
              className={`min-h-0 flex-1 overflow-auto rounded-2xl bg-white p-4 text-black sm:p-8 ${
                preview.kind === 'docx' ||
                (preview.kind === 'loading' && fileExtension === 'docx')
                  ? ''
                  : 'hidden'
              }`}
            />
            <div
              ref={pptxContainerRef}
              className={`flex min-h-0 flex-1 justify-center overflow-auto rounded-2xl bg-[var(--md-surface-container)] p-2 sm:p-4 ${
                isPptxActive ? '' : 'hidden'
              }`}
            />
            {preview.kind === 'loading' && (
              <div className="flex flex-1 items-center justify-center text-sm text-[var(--md-on-surface-variant)]">
                Preparing local preview…
              </div>
            )}
            {preview.kind === 'error' && (
              <div className="flex flex-1 items-center justify-center text-center text-sm text-rose-400">
                {preview.message}
              </div>
            )}
            {preview.kind === 'pdf' && objectUrl && (
              <iframe
                title={`PDF preview: ${file.name}`}
                src={objectUrl}
                className="h-full min-h-0 w-full flex-1 rounded-2xl bg-white"
              />
            )}
            {preview.kind === 'embed' && objectUrl && (
              <iframe
                title={`Document preview: ${file.name}`}
                src={objectUrl}
                allow="fullscreen"
                referrerPolicy="no-referrer"
                className="h-full min-h-0 w-full flex-1 rounded-2xl bg-white"
              />
            )}
            {preview.kind === 'media' && objectUrl && (
              <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto rounded-2xl bg-black/10 p-3">
                {preview.mediaType === 'image' && (
                  <img
                    src={objectUrl}
                    alt={file.name}
                    className="h-full max-h-full w-full object-contain"
                  />
                )}
                {preview.mediaType === 'audio' && (
                  <audio src={objectUrl} controls className="w-full max-w-xl" />
                )}
                {preview.mediaType === 'video' && (
                  <video
                    src={objectUrl}
                    controls
                    className="h-full max-h-full w-full rounded-xl object-contain"
                  />
                )}
              </div>
            )}
            {preview.kind === 'spreadsheet' && (
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-[var(--md-surface)]">
                <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)] px-3 py-2">
                  {preview.sheets.map((sheet) => (
                    <button
                      type="button"
                      key={sheet.name}
                      onClick={() => setActiveSheet(sheet.name)}
                      className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${
                        activeSheet === sheet.name
                          ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                          : 'text-[var(--md-on-surface-variant)] hover:bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)]'
                      }`}
                    >
                      {sheet.name}
                    </button>
                  ))}
                </div>
                <div className="min-h-0 flex-1 overflow-auto">
                  {currentSheet?.rows.length ? (
                    <table className="w-full border-collapse text-left text-sm">
                      <tbody>
                        {currentSheet.rows.map((row, rowIndex) => (
                          <tr
                            key={rowIndex}
                            className="border-b border-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)]"
                          >
                            {row.map((cell, cellIndex) => {
                              const Cell = rowIndex === 0 ? 'th' : 'td'
                              return (
                                <Cell
                                  key={cellIndex}
                                  className={`min-w-24 px-4 py-2 ${
                                    rowIndex === 0
                                      ? 'bg-[color-mix(in_srgb,var(--md-primary-container)_32%,transparent)] font-medium'
                                      : 'font-normal'
                                  }`}
                                >
                                  {getCellText(cell)}
                                </Cell>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="p-6 text-sm text-[var(--md-on-surface-variant)]">
                      This sheet is empty.
                    </p>
                  )}
                </div>
              </div>
            )}
            {preview.kind === 'text' && (
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-[var(--md-surface)]">
                <div className="flex shrink-0 justify-end border-b border-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)] p-2">
                  <button
                    type="button"
                    onClick={copyText}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--md-primary-container)] px-4 py-2 text-sm text-[var(--md-on-primary-container)] transition hover:brightness-110"
                  >
                    {copied ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    {copied ? 'Copied' : 'Copy Text'}
                  </button>
                </div>
                {preview.copyError && (
                  <p role="status" className="px-4 pt-2 text-sm text-rose-400">
                    {preview.copyError}
                  </p>
                )}
                <pre className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-words p-4 font-mono text-sm leading-6">
                  {preview.text}
                </pre>
              </div>
            )}
            {preview.kind === 'fallback' && (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
                <FileText className="h-10 w-10 text-[var(--md-on-surface-variant)]" />
                <p className="font-medium">Preview unavailable</p>
                <p className="text-sm text-[var(--md-on-surface-variant)]">
                  {file.name} ·{' '}
                  {file.size == null ? 'Linked file' : formatFileSize(file.size)} ·{' '}
                  {file.type || 'Unknown MIME type'}
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
