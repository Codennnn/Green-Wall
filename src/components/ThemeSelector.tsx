import { type ReactNode, useId } from 'react'

import { THEME_PRESETS } from '~/constants'
import { cn } from '~/lib/utils'
import type { ThemePreset, Themes } from '~/types'

import { getThemeProperties } from './ThemeVariablesProvider'

interface ThemeSelectorProps {
  className?: string
  id?: string
  legend: ReactNode
  value?: Themes
  onChange?: (theme: Themes) => void
}

function ThemePreview({ theme }: { theme: ThemePreset }) {
  return (
    <span
      aria-hidden="true"
      className="size-7 shrink-0 overflow-hidden rounded-md outline -outline-offset-1 outline-border"
      style={{
        ...getThemeProperties(theme),
        background: 'var(--theme-background-container)',
      }}
    >
      <span className="grid size-full grid-cols-2 gap-0.5 bg-(--theme-background) p-1">
        <span className="rounded-[1px] bg-(--level-1)" />
        <span className="rounded-[1px] bg-(--level-2)" />
        <span className="rounded-[1px] bg-(--level-3)" />
        <span className="rounded-[1px] bg-(--level-4)" />
      </span>
    </span>
  )
}

const selectableThemes: ThemePreset[] = THEME_PRESETS.filter((theme) => theme.selectable !== false)

export function ThemeSelector({ className, id, legend, value, onChange }: ThemeSelectorProps) {
  const groupName = useId()

  return (
    <fieldset className={cn('w-full min-w-0', className)} id={id}>
      <legend className="mb-1 text-sm font-medium">{legend}</legend>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9.5rem),1fr))] gap-x-4 sm:grid-cols-[repeat(auto-fit,minmax(11.5rem,1fr))]">
        {selectableThemes.map((theme) => (
          <label
            key={theme.name}
            className="flex min-h-11 min-w-0 cursor-pointer items-center gap-2.5 text-sm"
          >
            <input
              checked={value === theme.name}
              className="size-4 shrink-0 cursor-pointer appearance-none rounded-full border border-muted-foreground bg-background outline-offset-2 checked:border-5 checked:border-brand-600 focus-visible:outline-2 focus-visible:outline-brand-600"
              name={groupName}
              type="radio"
              value={theme.name}
              onChange={() => {
                onChange?.(theme.name)
              }}
            />
            <ThemePreview theme={theme} />
            <span className="min-w-0">{theme.label ?? theme.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
