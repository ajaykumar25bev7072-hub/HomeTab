import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ListTodo, Plus, Trash2, X } from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

function createTodoId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

/**
 * Floating To-Do trigger and slide-in panel. Panel visibility is controlled by
 * App so it can ensure only one drawer is open at a time.
 */
export default function TodoWidget({ visible = false, isOpen = false, onOpen, onClose }) {
  const [todos, setTodos] = useLocalStorage('todos', [])
  const [text, setText] = useState('')
  const safeTodos = Array.isArray(todos) ? todos : []
  const remaining = safeTodos.filter((todo) => !todo.completed).length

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
        className="fixed bottom-6 right-6 z-30 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[var(--glass-bg)] text-white/80 shadow-2xl transition-colors duration-200 hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
      >
        {isOpen ? <X className="h-5 w-5" /> : <ListTodo className="h-5 w-5" />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close To-Do panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onClose}
              className="fixed inset-0 z-40 cursor-default bg-black/30"
            />

            <motion.aside
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-label="To-Do list"
              initial={{ x: '100%', opacity: 0.8 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0.8 }}
              transition={{ type: 'tween', ease: [0.16, 1, 0.3, 1], duration: 0.25 }}
              className="material-card fixed right-0 top-0 z-50 flex h-full w-80 max-w-[calc(100vw-2rem)] flex-col rounded-none! border-y-0 border-r-0 p-5 text-white"
            >
              <header className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-light tracking-tight">To-Do</h2>
                  <p className="mt-1 text-xs text-white/50">{remaining} tasks remaining</p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close To-Do list"
                  className="rounded-xl p-2 text-white/60 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </header>

              <form onSubmit={addTodo} className="mb-5 flex gap-2">
                <label className="sr-only" htmlFor="todo-entry">Add a task</label>
                <input
                  id="todo-entry"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="Add a task…"
                  className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                />
                <button
                  type="submit"
                  aria-label="Add task"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white transition-colors hover:bg-[var(--accent-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:ring-offset-2 focus:ring-offset-gray-900"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </form>

              <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto">
                {safeTodos.map((todo) => (
                  <li
                    key={todo.id}
                    className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 transition-colors hover:bg-white/10"
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={Boolean(todo.completed)}
                      aria-label={`${todo.completed ? 'Mark incomplete' : 'Complete'}: ${todo.text}`}
                      onClick={() => toggleTodo(todo.id)}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] ${
                        todo.completed
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                          : 'border-white/30 text-transparent hover:border-[var(--accent-primary)]'
                      }`}
                    >
                      {todo.completed && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </button>

                    <span
                      className={`min-w-0 flex-1 break-words text-sm ${
                        todo.completed ? 'text-white/40 line-through' : 'text-white/90'
                      }`}
                    >
                      {todo.text}
                    </span>

                    <button
                      type="button"
                      onClick={() => deleteTodo(todo.id)}
                      aria-label={`Delete: ${todo.text}`}
                      className="rounded-lg p-1.5 text-white/40 opacity-100 transition-colors hover:bg-rose-500/20 hover:text-rose-300 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}

                {safeTodos.length === 0 && (
                  <li className="py-8 text-center text-sm text-white/40">No tasks yet. Add one above.</li>
                )}
              </ul>

              <footer className="mt-4 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={clearCompleted}
                  disabled={!safeTodos.some((todo) => todo.completed)}
                  className="w-full rounded-xl border border-white/10 px-3 py-2 text-sm text-white/70 transition-colors hover:border-[var(--accent-primary)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Clear Completed
                </button>
              </footer>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
