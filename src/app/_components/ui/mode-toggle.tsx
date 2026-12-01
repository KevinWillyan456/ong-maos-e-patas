'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'
import { Button } from './button'

const subscribe = () => () => {}

export function ModeToggle() {
  const { resolvedTheme, setTheme } = useTheme()

  // next-themes só descobre o tema no cliente (lê o localStorage), então na
  // hidratação usamos o mesmo valor do servidor para não gerar mismatch nos
  // atributos aria-label/title.
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  const isDark = hydrated && resolvedTheme === 'dark'
  const label = isDark ? 'Ativar tema claro' : 'Ativar tema escuro'

  return (
    <Button
      variant="secondary"
      size="icon"
      aria-label={label}
      title={label}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      <Sun className="h-[1.2rem] w-[1.2rem] dark:hidden" />
      <Moon className="hidden h-[1.2rem] w-[1.2rem] dark:block" />
    </Button>
  )
}
