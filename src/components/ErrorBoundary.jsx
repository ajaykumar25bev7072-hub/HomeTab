import { Component } from 'react'
import { RotateCcw, TriangleAlert } from 'lucide-react'

/** Every setting HomeTab keeps in `localStorage`. */
const SETTING_KEYS = [
  'shortcuts',
  'aiTools',
  'bookmarks',
  'todos',
  'themeMode',
  'accentColor',
  'glassOpacity',
  'clockFormat',
  'clockStyle',
  'showSeconds',
  'clockPosition',
  'zenMode',
  'showShortcuts',
  'showAiDock',
  'showTodos',
  'showBookmarks',
  'searchEngine',
  'backgroundGradient',
  'backgroundImage',
  'animatedBg',
  'scratchpad',
]

/** Clears stored settings. Blocked storage must not throw here. */
function resetUiSettings() {
  try {
    SETTING_KEYS.forEach((key) => window.localStorage.removeItem(key))
  } catch {
    // Private mode can block storage. The reload below still runs.
  }
}

/**
 * ErrorBoundary — the last line of defense for the page.
 *
 * A crash inside the React tree shows a `.ui-glass` recovery card instead of
 * a blank page. "Reset UI & Reload" clears the stored UI settings and reloads.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
    this.handleReset = this.handleReset.bind(this)
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Unknown error',
    }
  }

  componentDidCatch(error, errorInfo) {
    // No reporting service is used: the console is the only place it goes.
    console.error('HomeTab crashed:', error, errorInfo)
  }

  handleReset() {
    resetUiSettings()
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[var(--md-surface)] p-6 font-light text-[var(--md-on-surface)]">
        <section
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="hometab-crash-title"
          className="ui-glass w-full max-w-md rounded-[28px] p-6 sm:p-8"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]">
            <TriangleAlert className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
          </div>

          <h1 id="hometab-crash-title" className="text-xl font-medium">
            HomeTab hit a problem
          </h1>
          <p className="mt-2 text-sm font-normal leading-6 text-[var(--md-on-surface-variant)]">
            The page stopped because of an unexpected error. Your files and your data stay on
            this device.
          </p>

          <p className="mt-4 break-words rounded-[16px] bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] px-4 py-3 font-mono text-xs text-[var(--md-on-surface-variant)]">
            {this.state.message || 'Unknown error'}
          </p>

          <button
            type="button"
            onClick={this.handleReset}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--md-primary-container)] px-5 py-3 text-sm font-medium text-[var(--md-on-primary-container)] transition-colors duration-200 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Reset UI &amp; Reload
          </button>

          <p className="mt-4 text-xs font-normal text-[var(--md-on-surface-variant)]">
            Reset removes your saved UI settings and reloads the page. Your wallpaper and your
            Chrome bookmarks are not touched.
          </p>
        </section>
      </div>
    )
  }
}
