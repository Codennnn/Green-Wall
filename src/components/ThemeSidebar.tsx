import { useEffect, useId, useRef, useState } from 'react'
import { useEvent } from 'react-use-event-hook'

import { useTranslations } from 'next-intl'
import { PaletteIcon, PanelLeftCloseIcon } from 'lucide-react'

import { ThemeSetting } from '~/components/ThemeSetting'
import { Button } from '~/components/ui/button'
import { cn } from '~/lib/utils'

/** 与 Tailwind 的 lg 断点一致：以上为停靠侧栏，以下为全屏面板 */
const DOCKED_MEDIA_QUERY = '(min-width: 64rem)'

export function ThemeSidebar() {
  const t = useTranslations('settings')
  const sidebarId = useId()
  const openButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  // 两种形态的默认值不同，分开存储并交给 CSS 断点切换，避免首屏水合后闪烁
  const [isDockedOpen, setIsDockedOpen] = useState(true)
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false)

  const shouldMoveFocusRef = useRef(false)

  const toggleSidebar = (open: boolean) => {
    shouldMoveFocusRef.current = true

    if (window.matchMedia(DOCKED_MEDIA_QUERY).matches) {
      setIsDockedOpen(open)
    }
    else {
      setIsFullscreenOpen(open)
    }
  }

  // 被点击的按钮会随状态切换而隐藏，需将焦点移到对应的另一个按钮；隐藏元素无法聚焦，因此依次尝试即可
  useEffect(() => {
    if (!shouldMoveFocusRef.current) {
      return
    }

    shouldMoveFocusRef.current = false
    openButtonRef.current?.focus({ preventScroll: true })
    closeButtonRef.current?.focus({ preventScroll: true })
  }, [isDockedOpen, isFullscreenOpen])

  const handleKeyDown = useEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape' && !window.matchMedia(DOCKED_MEDIA_QUERY).matches) {
      toggleSidebar(false)
    }
  })

  useEffect(() => {
    if (!isFullscreenOpen) {
      return
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isFullscreenOpen, handleKeyDown])

  return (
    <>
      <Button
        ref={openButtonRef}
        aria-controls={sidebarId}
        aria-expanded={false}
        className={cn(
          'fixed bottom-4 left-4 z-40 shadow-md lg:bottom-auto lg:left-3 lg:top-24',
          isFullscreenOpen && 'max-lg:hidden',
          isDockedOpen && 'lg:hidden',
        )}
        title={t('showThemes')}
        variant="outline"
        onClick={() => {
          toggleSidebar(true)
        }}
      >
        <PaletteIcon />
        <span>{t('themes')}</span>
      </Button>

      <aside
        aria-label={t('themes')}
        className={cn(
          'theme-sidebar fixed inset-0 z-60 bg-background lg:right-auto lg:z-40 lg:w-(--theme-sidebar-width) lg:border-r',
          !isFullscreenOpen && 'max-lg:hidden',
          !isDockedOpen && 'lg:hidden',
        )}
        data-docked-open={isDockedOpen}
        data-fullscreen-open={isFullscreenOpen}
        id={sidebarId}
      >
        <div className="size-full overflow-y-auto overscroll-contain p-4">
          <ThemeSetting />
        </div>

        <Button
          ref={closeButtonRef}
          aria-controls={sidebarId}
          aria-expanded={true}
          aria-label={t('hideThemes')}
          className="absolute right-3 top-2 bg-background"
          size="icon-sm"
          title={t('hideThemes')}
          variant="ghost"
          onClick={() => {
            toggleSidebar(false)
          }}
        >
          <PanelLeftCloseIcon />
        </Button>
      </aside>
    </>
  )
}
