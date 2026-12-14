import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Gamepad2, RotateCcw, X } from 'lucide-react'

const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function getWinner(board) {
  for (const [first, second, third] of WINNING_LINES) {
    if (board[first] && board[first] === board[second] && board[first] === board[third]) {
      return board[first]
    }
  }
  return null
}

function getWinningLine(board) {
  return WINNING_LINES.find(([first, second, third]) =>
    board[first] && board[first] === board[second] && board[first] === board[third],
  ) ?? null
}

function getBestBotMove(board) {
  let bestScore = -Infinity
  let bestMoves = []

  board.forEach((square, index) => {
    if (square) return

    const nextBoard = [...board]
    nextBoard[index] = 'O'
    const score = getMinimaxScore(nextBoard, false, 0)

    if (score > bestScore) {
      bestScore = score
      bestMoves = [index]
    } else if (score === bestScore) {
      bestMoves.push(index)
    }
  })

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] ?? null
}

function getMinimaxScore(board, isBotTurn, depth) {
  const winner = getWinner(board)
  if (winner === 'O') return 10 - depth
  if (winner === 'X') return depth - 10
  if (board.every(Boolean)) return 0

  let bestScore = isBotTurn ? -Infinity : Infinity

  board.forEach((square, index) => {
    if (square) return

    const nextBoard = [...board]
    nextBoard[index] = isBotTurn ? 'O' : 'X'
    const score = getMinimaxScore(nextBoard, !isBotTurn, depth + 1)
    bestScore = isBotTurn ? Math.max(bestScore, score) : Math.min(bestScore, score)
  })

  return bestScore
}

export default function TicTacToeWidget({
  visible = true,
  isOpen = false,
  onOpen,
  onClose,
}) {
  const [board, setBoard] = useState(Array(9).fill(null))
  const [nextPlayer, setNextPlayer] = useState('X')
  const winner = getWinner(board)
  const winningLine = getWinningLine(board)
  const isDraw = !winner && board.every(Boolean)
  const isBotThinking = nextPlayer === 'O' && !winner && !isDraw

  useEffect(() => {
    if (!isBotThinking) return undefined

    const move = getBestBotMove(board)
    if (move === null) return undefined

    const timeoutId = window.setTimeout(() => {
      setBoard((current) => current.map((square, index) =>
        index === move ? 'O' : square,
      ))
      setNextPlayer('X')
    }, 400)

    return () => window.clearTimeout(timeoutId)
  }, [board, isBotThinking])

  useEffect(() => {
    if (!isOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  const playSquare = (index) => {
    if (board[index] || winner || isDraw || nextPlayer !== 'X') return

    setBoard((current) => current.map((square, squareIndex) =>
      squareIndex === index ? 'X' : square,
    ))
    setNextPlayer('O')
  }

  const resetGame = () => {
    setBoard(Array(9).fill(null))
    setNextPlayer('X')
  }

  if (!visible) return null

  return (
    <>
      <button
        type="button"
        onClick={isOpen ? onClose : onOpen}
        aria-label={isOpen ? 'Close Tic-Tac-Toe' : 'Play Tic-Tac-Toe'}
        aria-expanded={isOpen}
        className="m3-glass fixed right-56 top-6 z-30 flex h-11 w-11 items-center justify-center rounded-2xl text-[var(--md-on-surface-variant)] shadow-2xl transition-colors duration-200 hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
      >
        {isOpen ? (
          <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <Gamepad2 className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            role="dialog"
            aria-label="Tic-Tac-Toe game"
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className="m3-glass fixed right-56 top-20 z-40 w-[280px] max-w-[calc(100vw-2rem)] rounded-[28px] p-5 text-[var(--md-on-surface)] shadow-2xl"
          >
            <header className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                  You vs. Bot
                </h2>
                <p className="mt-1 text-sm font-normal text-[var(--md-on-surface)]" role="status">
                  {winner === 'X'
                    ? 'You win!'
                    : winner === 'O'
                      ? 'The bot wins!'
                      : isDraw
                        ? "It's a draw!"
                        : isBotThinking
                          ? 'Bot is thinking...'
                          : 'Your turn (X)'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Tic-Tac-Toe"
                className="rounded-full p-1.5 text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div className="relative" role="group" aria-label="Game board">
              <div className="grid grid-cols-3 gap-2">
                {board.map((square, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => playSquare(index)}
                    disabled={Boolean(square) || Boolean(winner) || isDraw || isBotThinking}
                    aria-label={`Square ${index + 1}${square ? `, ${square}` : ', empty'}`}
                    className="flex aspect-square items-center justify-center rounded-2xl border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container-high)_75%,transparent)] text-3xl font-medium text-[var(--md-primary)] transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--md-primary)_12%,transparent)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)] disabled:cursor-default disabled:hover:bg-[color-mix(in_srgb,var(--md-surface-container-high)_75%,transparent)]"
                  >
                    {square}
                  </button>
                ))}
              </div>

              {winningLine && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="pointer-events-none absolute z-10 h-1 rounded-full bg-[var(--md-on-surface)] shadow-md"
                  style={
                    winningLine[0] === 0 && winningLine[2] === 2
                      ? { left: '4%', top: 'calc(16.6667% - 0.1667rem)', width: '92%', transform: 'translateY(-50%)' }
                      : winningLine[0] === 3 && winningLine[2] === 5
                        ? { left: '4%', top: '50%', width: '92%', transform: 'translateY(-50%)' }
                        : winningLine[0] === 6 && winningLine[2] === 8
                          ? { left: '4%', top: 'calc(83.3333% + 0.1667rem)', width: '92%', transform: 'translateY(-50%)' }
                          : winningLine[0] === 0 && winningLine[2] === 6
                            ? { left: 'calc(16.6667% - 0.1667rem)', top: '50%', width: '92%', transform: 'translate(-50%, -50%) rotate(90deg)', transformOrigin: 'center center' }
                            : winningLine[0] === 1 && winningLine[2] === 7
                              ? { left: '50%', top: '50%', width: '92%', transform: 'translate(-50%, -50%) rotate(90deg)', transformOrigin: 'center center' }
                              : winningLine[0] === 2 && winningLine[2] === 8
                                ? { left: 'calc(83.3333% + 0.1667rem)', top: '50%', width: '92%', transform: 'translate(-50%, -50%) rotate(90deg)', transformOrigin: 'center center' }
                                : winningLine[0] === 0 && winningLine[2] === 8
                                  ? { left: '50%', top: '50%', width: '130%', transform: 'translate(-50%, -50%) rotate(45deg)', transformOrigin: 'center center' }
                                  : { left: '50%', top: '50%', width: '130%', transform: 'translate(-50%, -50%) rotate(-45deg)', transformOrigin: 'center center' }
                  }
                />
              )}
            </div>

            <button
              type="button"
              onClick={resetGame}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] px-3 py-2 text-sm font-normal text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:border-[var(--md-primary)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              New game
            </button>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}
