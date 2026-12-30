import { startTransition, useOptimistic } from 'react'

import { useTranslations } from 'next-intl'

import { ThemeSelector } from '~/components/ThemeSelector'
import { useData } from '~/DataContext'
import { eventTracker } from '~/lib/analytics'
import type { Themes } from '~/types'

export function ThemeSetting({ id }: { id?: string }) {
  const t = useTranslations('settings')
  const { settings, dispatchSettings } = useData()

  // 图表重绘较慢，先乐观更新选中态，避免单选框响应延迟
  const [selectedTheme, setOptimisticTheme] = useOptimistic(settings.theme)

  function handleThemeChange(theme: Themes) {
    eventTracker.ui.theme.change(theme)
    eventTracker.ui.settings.change('theme', theme)

    startTransition(() => {
      setOptimisticTheme(theme)
      dispatchSettings({ type: 'theme', payload: theme })
    })
  }

  return (
    <ThemeSelector
      className="mx-auto max-w-5xl scroll-mt-4"
      id={id}
      legend={t('themes')}
      value={selectedTheme}
      onChange={handleThemeChange}
    />
  )
}
