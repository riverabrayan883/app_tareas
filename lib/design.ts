

export const C = {
  
  bg:      '#0a0a0f',
  surface: '#13131f',
  card:    '#1c1c2e',
  panel:   '#252538',
  border:  '#2e2e4a',

  
  text:    '#f0f0ff',
  textDim: '#8888aa',
  muted:   '#55556a',

  
  accent:  '#7c6af7',
  accentD: '#5a4fd4',
  glow:    '#a78bfa',

  
  success: '#34d399',
  danger:  '#f87171',
  warning: '#fbbf24',
  info:    '#60a5fa',
} as const

export const PRIORITY = {
  high:   { color: C.danger,  bg: 'rgba(248,113,113,0.12)', border: 'rgba(248,113,113,0.3)', label: 'HIGH', emoji: '🔴' },
  medium: { color: C.warning, bg: 'rgba(251,191,36,0.12)',  border: 'rgba(251,191,36,0.3)',  label: 'MED',  emoji: '🟡' },
  low:    { color: C.success, bg: 'rgba(52,211,153,0.12)',  border: 'rgba(52,211,153,0.3)',  label: 'LOW',  emoji: '🟢' },
} as const

export const GRADIENTS = [
  ['#6366f1', '#8b5cf6'] as const,
  ['#06b6d4', '#3b82f6'] as const,
  ['#ec4899', '#f472b6'] as const,
  ['#10b981', '#34d399'] as const,
  ['#f59e0b', '#ef4444'] as const,
]

export function pickGradient(str: string) {
  return GRADIENTS[str.length % GRADIENTS.length]
}

export function formatRelative(ts: number): string {
  const m = Math.floor((Date.now() - ts) / 60000)
  if (m < 1)  return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}