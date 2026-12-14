import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ListTodo, Plus, Trash2, X } from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { glassSurface } from '../utils/glass.js'

function createTodoId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

/**
 * Floating To-Do panel, pinned in the top-left corner under its trigger.
 * Panel visibility is controlled by App so only one drawer is open at a time.
 *
 * @param {object} props
 * @param {boolean} [props.visible] - show the trigger button at all
 * @param {boolean} [props.isOpen]
 * @param {() => void} [props.onOpen]
 * @param {() => void} [props.onClose]
 * @param {number} [props.glassOpacity] - 0 to 100 percent; 0 is clear, 100 is solid white
 */
export default function TodoWidget({
  visible = false,
  isOpen = false,
  onOpen,
  onClose,
  glassOpacity = 10,
}) {
  const [todos, setTodos] = useLocalStorage('todos', [])
  const [text, setText] = useState('')
  const safeTodos = Array.isArray(todos) ? todos : []
  const remaining = safeTodos.filter((todo) => !todo.completed).length

  const glassStyle = {
    backgroundColor: glassSurface(glassOpacity),
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
  }

  const addTodo = (event) => {
    event.preventDefault()
    const cleanText = text.trim()
    if (!cleanText) return

    setTodos((current) => [
      ...(Array.isArray(current) ? current : []),
      { id: createTodoId(), text: cleanText, completed: false, createdAt: Date.now() },
    ])
    setText('')
  }

  const toggleTodo = (id) => {
    setTodos((current) =>
      (Array.isArray(current) ? current : []).map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    )
  }

  const deleteTodo = (id) => {
    setTodos((current) => (Array.isArray(current) ? current : []).filter((todo) => todo.id !== id))
  }

  const clearCompleted = () => {
    setTodos((current) => (Array.isArray(current) ? current : []).filter((todo) => !todo.completed))
  }

  if (!visible) return null

  return (
    <>
      <button
        type="button"
        onClick={isOpen ? onClose : onOpen}
        aria-label={isOpen ? 'Close To-Do list' : 'Open To-Do list'}
        aria-expanded={isOpen}
        className="fixed left-6 top-6 z-30 flex h-12 w-12 items-center justify-center rounded-2xl border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container)_85%,transparent)] text-[var(--md-on-surface-variant)] shadow-2xl backdrop-blur-md transition-colors duration-200 hover:bg-[var(--md-surface-container-high)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
      >
        {isOpen ? <X className="h-5 w-5" /> : <ListTodo className="h-5 w-5" />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            role="dialog"
            aria-label="To-Do list"
            initial={{ opacity: 0, scale: 0.94, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            style={glassStyle}
            className="absolute left-6 top-20 z-40 flex h-[450px] w-[350px] max-w-[calc(100vw-2rem)] flex-col rounded-[28px] border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] p-5 text-[var(--md-on-surface)] shadow-2xl"
          >
            <header className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                  My Tasks
                </h2>
                <p className="mt-1 text-xs font-normal text-[var(--md-on-surface-variant)]">
                  {remaining} remaining
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close To-Do list"
                className="rounded-full p-1.5 text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <form onSubmit={addTodo} className="mb-4 flex gap-2">
              <label className="sr-only" htmlFor="todo-entry">
                Add a task
              </label>
              <input
                id="todo-entry"
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Add a task…"
                className="min-w-0 flex-1 rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[var(--md-surface-container-high)] px-4 py-2 text-sm font-normal text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
              />
              <button
                type="submit"
                aria-label="Add task"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] transition-colors duration-200 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
              >
                <Plus className="h-5 w-5" />
              </button>
            </form>

            <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto">
              {safeTodos.map((todo) => (
                <li
                  key={todo.id}
                  className="group flex items-center gap-3 rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)] px-3 py-2.5 transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-primary)_8%,transparent)]"
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={Boolean(todo.completed)}
                    aria-label={`${todo.completed ? 'Mark incomplete' : 'Complete'}: ${todo.text}`}
                    onClick={() => toggleTodo(todo.id)}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)] ${
                      todo.completed
                        ? 'border-[var(--md-primary-container)] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                        : 'border-[var(--md-on-surface-variant)] text-transparent hover:border-[var(--md-primary)]'
                    }`}
                  >
                    <motion.span
                      initial={false}
                      animate={{
                        scale: todo.completed ? 1 : 0,
                        opacity: todo.completed ? 1 : 0,
                      }}
                      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                      className="flex items-center justify-center"
                    >
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                    </motion.span>
                  </button>

                  <span
                    className={`min-w-0 flex-1 break-words text-sm font-normal ${
                      todo.completed
                        ? 'text-[var(--md-on-surface-variant)] line-through'
                        : 'text-[var(--md-on-surface)]'
                    }`}
                  >
                    {todo.text}
                  </span>

                  <button
                    type="button"
                    onClick={() => deleteTodo(todo.id)}
                    aria-label={`Delete: ${todo.text}`}
                    className="rounded-full p-1.5 text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-rose-500/20 hover:text-rose-400 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)] sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}

              {safeTodos.length === 0 && (
                <li className="py-10 text-center text-sm font-normal text-[var(--md-on-surface-variant)]">
                  No tasks yet. Add one above.
                </li>
              )}
            </ul>

            <footer className="mt-4 border-t border-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)] pt-4">
              <button
                type="button"
                onClick={clearCompleted}
                disabled={!safeTodos.some((todo) => todo.completed)}
                className="w-full rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] px-3 py-2 text-sm font-normal text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:border-[var(--md-primary)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Clear Completed
              </button>
            </footer>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}
