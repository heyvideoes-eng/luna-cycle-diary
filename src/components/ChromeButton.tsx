import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { motion } from 'framer-motion'

type NativeButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart' | 'onAnimationEnd' | 'onAnimationIteration'
>

interface ChromeButtonProps extends NativeButtonProps {
  children: ReactNode
  variant?: 'primary' | 'chrome' | 'ghost'
}

export function ChromeButton({ children, variant = 'primary', className = '', ...rest }: ChromeButtonProps) {
  const base =
    'relative inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-display font-semibold text-sm tracking-wide transition-transform active:scale-95 disabled:opacity-40'

  const variants: Record<string, string> = {
    primary:
      'bg-gradient-to-b from-hotpink to-cyberpurple text-white shadow-[0_6px_0_rgba(185,103,255,0.45),0_8px_16px_-4px_rgba(255,110,199,0.5)]',
    chrome:
      'bg-gradient-to-b from-chrome-light via-chrome to-chrome-dark text-ink shadow-[0_4px_0_rgba(170,170,170,0.6),inset_0_1px_0_rgba(255,255,255,0.9)]',
    ghost: 'bg-white/50 text-ink backdrop-blur border border-white/70',
  }

  return (
    <motion.button whileTap={{ scale: 0.94 }} className={`${base} ${variants[variant]} ${className}`} {...rest}>
      {children}
    </motion.button>
  )
}
