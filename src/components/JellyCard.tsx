import type { HTMLAttributes, ReactNode } from 'react'

interface JellyCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  tint?: 'pink' | 'lilac' | 'blue' | 'mint'
}

const TINTS: Record<string, string> = {
  pink: 'from-white/80 via-babypink/40 to-white/60',
  lilac: 'from-white/80 via-lilac/40 to-white/60',
  blue: 'from-white/80 via-babyblue/40 to-white/60',
  mint: 'from-white/80 via-mint/40 to-white/60',
}

export function JellyCard({ children, tint = 'pink', className = '', ...rest }: JellyCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-[28px] border border-white/60 bg-gradient-to-br ${TINTS[tint]} p-5 shadow-[0_8px_24px_-6px_rgba(130,80,180,0.25)] backdrop-blur-xl dark:border-white/10 dark:from-white/10 dark:via-white/5 dark:to-transparent ${className}`}
      {...rest}
    >
      <div
        className="pointer-events-none absolute -top-8 -left-6 h-20 w-32 rotate-[-15deg] rounded-full bg-white/50 blur-xl dark:bg-white/10"
        aria-hidden
      />
      <div className="relative">{children}</div>
    </div>
  )
}
