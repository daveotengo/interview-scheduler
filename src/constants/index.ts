import type { Duration } from '@/types'

export const DAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const
export const DAYS_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const

export const CALENDAR_START_HOUR = 9
export const CALENDAR_END_HOUR = 18 // exclusive — last slot is 17:30

export const DURATIONS: Duration[] = [15, 30, 60]

export const DURATION_LABELS: Record<Duration, string> = {
  15: '15 min',
  30: '30 min',
  60: '1 hour',
}

export const WEEK_LABEL = 'Week of Mar 24–28, 2026'

export const ENGINEER_COLORS = [
  {
    color: '#4c6ef5',
    colorLight: '#dbe4ff',
    colorText: '#364fc7',
    avatarBg: '#eef2ff',
  },
  {
    color: '#0ca678',
    colorLight: '#d3f9d8',
    colorText: '#087f5b',
    avatarBg: '#ebfbee',
  },
  {
    color: '#e64980',
    colorLight: '#ffdeeb',
    colorText: '#a61e4d',
    avatarBg: '#fff0f6',
  },
]
