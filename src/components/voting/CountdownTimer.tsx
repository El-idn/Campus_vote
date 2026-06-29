import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'
import { getTimeRemaining } from '@/utils/format'

interface CountdownTimerProps {
  endDate: string
  onExpire?: () => void
}

export function CountdownTimer({ endDate, onExpire }: CountdownTimerProps) {
  const [time, setTime] = useState(getTimeRemaining(endDate))

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = getTimeRemaining(endDate)
      setTime(remaining)
      if (remaining.expired) {
        onExpire?.()
        clearInterval(interval)
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [endDate, onExpire])

  if (time.expired) {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-2 text-destructive">
        <Clock className="h-4 w-4" />
        <span className="font-medium">Election has ended</span>
      </div>
    )
  }

  const units = [
    { value: time.days, label: 'Days' },
    { value: time.hours, label: 'Hrs' },
    { value: time.minutes, label: 'Min' },
    { value: time.seconds, label: 'Sec' },
  ]

  return (
    <div className="flex items-center gap-3">
      <Clock className="h-5 w-5 text-primary" />
      <div className="flex gap-2">
        {units.map((unit) => (
          <div key={unit.label} className="rounded-lg bg-primary/10 px-3 py-2 text-center min-w-[3.5rem]">
            <div className="text-lg font-bold text-primary">{String(unit.value).padStart(2, '0')}</div>
            <div className="text-xs text-muted-foreground">{unit.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
