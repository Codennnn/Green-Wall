import { useState } from 'react'
import { useEvent } from 'react-use-event-hook'

import { useTranslations } from 'next-intl'
import {
  ArrowBigUpDashIcon,
  ArrowUpRightIcon,
  XIcon,
} from 'lucide-react'

import { StatCard, StatValue } from '~/components/StaticCard'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Empty, EmptyDescription } from '~/components/ui/empty'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '~/components/ui/popover'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Skeleton } from '~/components/ui/skeleton'
import { useDateFormatters } from '~/hooks/useDateFormatters'
import { useContributionDayQuery } from '~/hooks/useQueries'
import type {
  ContributionDayItem,
  ContributionDayItemType,
  ContributionDayRepo,
  DataAccessOptions,
  GitHubUsername,
} from '~/types'

const STAT_CARD_ICON_SIZE = 'size-5'

/** 每个仓库在浮层里最多展示的条目数 */
const MAX_ITEMS_PER_REPO = 3

const WEEKDAY_KEYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const

type WeekdayKey = (typeof WEEKDAY_KEYS)[number]

const ITEM_TYPE_LABEL_KEYS: Record<
  ContributionDayItemType,
  'dayItemPullRequest' | 'dayItemReview' | 'dayItemIssue'
> = {
  pullRequest: 'dayItemPullRequest',
  review: 'dayItemReview',
  issue: 'dayItemIssue',
}

type ActivityCounts = Pick<
  ContributionDayRepo,
  'commits' | 'pullRequests' | 'reviews' | 'issues'
>

function getWeekdayKey(date: string | undefined): WeekdayKey | undefined {
  if (!date) {
    return undefined
  }

  const ms = Date.parse(`${date}T00:00:00Z`)

  if (Number.isNaN(ms)) {
    return undefined
  }

  return WEEKDAY_KEYS[new Date(ms).getUTCDay()]
}

function getRepoShortName(nameWithOwner: string): string {
  return nameWithOwner.split('/').at(1) ?? nameWithOwner
}

function getActivityTotal(counts: ActivityCounts): number {
  return counts.commits + counts.pullRequests + counts.reviews + counts.issues
}

function DayDetailsSkeleton() {
  return (
    <div className="flex flex-col gap-1">
      {Array.from({ length: 4 }).map((_, index) => {
        return (
          <div
            key={index}
            className="rounded-md px-2 py-2"
          >
            <Skeleton className="mb-2 h-4 w-full" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        )
      })}
    </div>
  )
}

export interface MostActiveDayCardProps {
  className?: string
  username: GitHubUsername
  accessOptions?: DataAccessOptions
  /** 全年最活跃日期，格式 YYYY-MM-DD */
  date?: string
  /** 当天贡献总数 */
  count?: number
  isLoading?: boolean
  onOpenChange?: (open: boolean) => void
  onMouseEnter?: () => void
  onMouseLeave?: () => void
}

export function MostActiveDayCard(props: MostActiveDayCardProps) {
  const {
    className,
    username,
    accessOptions,
    date,
    count,
    isLoading = false,
    onOpenChange,
    onMouseEnter,
    onMouseLeave,
  } = props

  const t = useTranslations('stats')
  const tCommon = useTranslations('common')
  const tWeekdays = useTranslations('weekdays')
  const { formatDate } = useDateFormatters()

  const [isOpen, setIsOpen] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const dayQuery = useContributionDayQuery(username, date, accessOptions, {
    enabled: isOpen || isHovered,
    staleTime: 10 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  })

  const details = dayQuery.data?.data
  const meta = dayQuery.data?.meta
  const isDetailsLoading
    = Boolean(date) && (dayQuery.isLoading || (dayQuery.isFetching && !details))
  const isDetailsError = dayQuery.isError && !details && !isDetailsLoading

  const handleOpenChange = useEvent((open: boolean) => {
    setIsOpen(open)
    onOpenChange?.(open)
  })

  const handleMouseEnter = useEvent(() => {
    setIsHovered(true)
    onMouseEnter?.()
  })

  const handleMouseLeave = useEvent(() => {
    setIsHovered(false)
    onMouseLeave?.()
  })

  const handleRetry = useEvent(() => {
    void dayQuery.refetch()
  })

  const formatActivityParts = (counts: ActivityCounts): string[] => {
    const parts: string[] = []

    if (counts.commits > 0) {
      parts.push(t('dayDetailCommits', { count: counts.commits }))
    }

    if (counts.pullRequests > 0) {
      parts.push(t('dayDetailPullRequests', { count: counts.pullRequests }))
    }

    if (counts.reviews > 0) {
      parts.push(t('dayDetailReviews', { count: counts.reviews }))
    }

    if (counts.issues > 0) {
      parts.push(t('dayDetailIssues', { count: counts.issues }))
    }

    return parts
  }

  const detailActivityTotal = details
    ? details.repos.reduce((sum, repo) => sum + getActivityTotal(repo), 0)
    : 0
  const unattributedCount
    = details && typeof count === 'number'
      ? Math.max(0, count - detailActivityTotal)
      : 0

  const primaryRepo = details?.repos[0]
  const primaryRepoParts = primaryRepo ? formatActivityParts(primaryRepo) : []
  const clueText = primaryRepo && primaryRepoParts.length > 0
    ? `${t('mostActiveDayClue', { repo: getRepoShortName(primaryRepo.nameWithOwner) })} · ${primaryRepoParts.join(' · ')}`
    : details?.repos.length === 0 && unattributedCount > 0
      ? t('dayDetailUnattributed', { count: unattributedCount })
      : undefined

  const weekdayKey = getWeekdayKey(date)
  const itemsByRepo = new Map<string, ContributionDayItem[]>()

  for (const item of details?.items ?? []) {
    const repoItems = itemsByRepo.get(item.repository) ?? []
    repoItems.push(item)
    itemsByRepo.set(item.repository, repoItems)
  }

  const githubDayUrl = date
    ? `https://github.com/${encodeURIComponent(username)}?tab=overview&from=${date}&to=${date}`
    : undefined

  const footerNote = unattributedCount > 0
    ? t('dayDetailUnattributed', { count: unattributedCount })
    : meta?.mode === 'public'
      ? t('dayDetailPublicOnly')
      : null

  const hasDetails = details
    ? details.repos.length > 0 || details.items.length > 0
    : false

  const cardNode = (
    <StatCard
      icon={<ArrowBigUpDashIcon className={STAT_CARD_ICON_SIZE} />}
      title={t('maxContributions')}
    >
      <div className="pt-grid-item-sm p-grid-item">
        <StatValue
          large
          isLoading={isLoading}
          subValue={formatDate(date)}
          unit={t('unitContributions')}
          value={count}
        />
      </div>
    </StatCard>
  )

  return (
    <div
      className={className}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {date
        ? (
            <Popover
              open={isOpen}
              onOpenChange={handleOpenChange}
            >
              <PopoverTrigger
                openOnHover
                nativeButton={false}
                render={(
                  <div
                    className="block h-full w-full cursor-pointer appearance-none rounded-[12px] border-0 bg-transparent p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  />
                )}
              >
                {cardNode}
              </PopoverTrigger>

              <PopoverContent
                align="start"
                className="**:data-[slot=popover-viewport]:p-0 w-[min(90vw,460px)]"
                side="right"
              >
                <div className="flex items-center gap-2 p-grid-item">
                  <span className="font-medium">
                    {formatDate(date)}
                    {weekdayKey && (
                      <span className="ml-2 font-normal text-foreground/60">
                        {tWeekdays(weekdayKey)}
                      </span>
                    )}
                  </span>

                  <Badge size="sm" variant="secondary">
                    {t('dayDetailBadge')}
                  </Badge>

                  <PopoverClose
                    className="ml-auto"
                    render={(
                      <Button size="icon-sm" type="button" variant="ghost">
                        <XIcon />
                      </Button>
                    )}
                    title={tCommon('close')}
                  />
                </div>

                <ScrollArea scrollFade className="h-72">
                  <div className="p-grid-item">
                    {isDetailsLoading
                      ? <DayDetailsSkeleton />
                      : isDetailsError
                        ? (
                            <Empty>
                              <EmptyDescription className="text-destructive">
                                {t('dayDetailFailed')}
                              </EmptyDescription>
                              <Button
                                size="sm"
                                type="button"
                                variant="outline"
                                onClick={handleRetry}
                              >
                                {t('dayDetailRetry')}
                              </Button>
                            </Empty>
                          )
                        : !hasDetails
                            ? (
                                <Empty>
                                  <EmptyDescription>
                                    {t('dayDetailEmpty')}
                                  </EmptyDescription>
                                </Empty>
                              )
                            : (
                                <div className="flex flex-col gap-grid-item">
                                  {clueText && (
                                    <p className="rounded-md bg-foreground/4 p-3 text-sm leading-relaxed">
                                      {clueText}
                                    </p>
                                  )}

                                  {details && details.repos.length > 0 && (
                                    <ul className="flex flex-col gap-3">
                                      {details.repos.map((repo) => {
                                        const repoItems = (
                                          itemsByRepo.get(repo.nameWithOwner) ?? []
                                        ).slice(0, MAX_ITEMS_PER_REPO)
                                        const parts = formatActivityParts(repo)

                                        return (
                                          <li
                                            key={repo.url}
                                            className="flex flex-col gap-1"
                                          >
                                            <div className="flex flex-col gap-0.5 px-2">
                                              <a
                                                className="truncate font-medium text-sm hover:underline"
                                                href={repo.url}
                                                rel="noreferrer"
                                                target="_blank"
                                              >
                                                {repo.nameWithOwner}
                                              </a>

                                              {parts.length > 0 && (
                                                <span className="text-foreground/60 text-xs tabular-nums">
                                                  {parts.join(' · ')}
                                                </span>
                                              )}
                                            </div>

                                            {repoItems.length > 0 && (
                                              <ul className="flex flex-col">
                                                {repoItems.map((item) => {
                                                  return (
                                                    <li
                                                      key={`${item.type}-${item.number}-${item.url}`}
                                                    >
                                                      <a
                                                        className="flex items-start gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-foreground/6"
                                                        href={item.url}
                                                        rel="noreferrer"
                                                        target="_blank"
                                                      >
                                                        <span className="mt-0.5 shrink-0 rounded bg-foreground/6 px-1.5 text-foreground/60 text-xs leading-5">
                                                          {t(ITEM_TYPE_LABEL_KEYS[item.type])}
                                                        </span>
                                                        <span className="min-w-0 flex-1 break-words">
                                                          {item.title}
                                                        </span>
                                                      </a>
                                                    </li>
                                                  )
                                                })}
                                              </ul>
                                            )}
                                          </li>
                                        )
                                      })}
                                    </ul>
                                  )}
                                </div>
                              )}
                  </div>
                </ScrollArea>

                <div className="flex items-center gap-2 border-t border-foreground/10 p-grid-item text-foreground/60 text-xs">
                  {footerNote && (
                    <span className="min-w-0">
                      {footerNote}
                    </span>
                  )}

                  {githubDayUrl && (
                    <a
                      className="ml-auto inline-flex shrink-0 items-center gap-1 text-foreground/80 transition-colors hover:text-foreground"
                      href={githubDayUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {t('dayDetailViewOnGitHub')}
                      <ArrowUpRightIcon className="size-3" />
                    </a>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          )
        : cardNode}
    </div>
  )
}
