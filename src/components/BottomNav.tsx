import { NavLink } from 'react-router-dom'

const ITEMS = [
  { to: '/', label: 'home', icon: '✦' },
  { to: '/calendar', label: 'calendar', icon: '◍' },
  { to: '/log', label: 'log', icon: '✚' },
  { to: '/insights', label: 'insights', icon: '✵' },
  { to: '/settings', label: 'settings', icon: '⚙' },
]

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md items-center justify-around rounded-t-[28px] border-t border-white/60 bg-white/70 px-2 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-nightbg/70">
      {ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1 font-display text-[11px] font-semibold transition-colors ${
              isActive ? 'bg-gradient-to-b from-hotpink/20 to-cyberpurple/20 text-cyberpurple' : 'text-ink/50 dark:text-white/50'
            }`
          }
        >
          <span className="text-lg leading-none">{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
