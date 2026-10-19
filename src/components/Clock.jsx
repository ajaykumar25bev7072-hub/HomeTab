import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'

function getGreeting(hour) {
  if (hour < 12) return 'Good Morning'
  if (hour < 18) return 'Good Afternoon'
  return 'Good Evening'
}

export default function Clock({ format = '24h' }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const is24Hour = format === '24h'

  const { time, meridiem, date } = useMemo(() => {
    const hours24 = now.getHours()
    const hours = is24Hour ? hours24 : hours24 % 12 || 12

    return {
      time: `${String(hours).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      meridiem: is24Hour ? '' : hours24 >= 12 ? 'PM' : 'AM',
      date: now.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    }
  }, [now, is24Hour])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="bg-white/5 border border-white/10 rounded-2xl p-6 px-10 sm:px-14 shadow-2xl text-white font-light text-center select-none backdrop-blur-sm"
    >
      {/* Greeting */}
      <p className="text-xs sm:text-sm font-light uppercase tracking-[0.4em] text-white/60">
        {getGreeting(now.getHours())}
      </p>

      {/* Time Container - FIXED: Added closing div */}
      <div className="mt-3 flex items-start justify-center">
        <time className="text-7xl sm:text-8xl font-thin leading-none tracking-tight tabular-nums drop-shadow-lg">
          {time}
        </time>
        {meridiem && (
          <span className="ml-2 mt-1 sm:mt-2 text-xl sm:text-2xl font-light text-white/60">
            {meridiem}
          </span>
        )}
      </div>

      {/* Date */}
      <p className="mt-4 text-lg opacity-70">{date}</p>
    </motion.div>
  )
}