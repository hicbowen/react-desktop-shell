import { useEffect, useRef, useState } from 'react'
import { ChevronLeft16Regular } from '@fluentui/react-icons/svg/chevron-left'
import { ChevronRight16Regular } from '@fluentui/react-icons/svg/chevron-right'
import { ChevronDown16Regular } from '@fluentui/react-icons/svg/chevron-down'
import { ChevronUp16Regular } from '@fluentui/react-icons/svg/chevron-up'
import { Dismiss16Regular } from '@fluentui/react-icons/svg/dismiss'
import { useAppLocale } from '../localization/useAppLocale'
import { appDateToLocalDate } from './dateMath'
import type { AppDateValue } from './types'

export type CalendarMonthNavigation = { mode: 'year' | 'month'; year: number }

interface AppCalendarMonthNavigationProps {
  navigation: CalendarMonthNavigation
  displayedMonth: AppDateValue
  earliestMonth: AppDateValue
  latestMonth: AppDateValue
  onClose: () => void
  onOpenYears: () => void
  onChooseYear: (year: number) => void
  onChooseMonth: (month: AppDateValue) => void
}

const YEARS_PER_PAGE = 12

export function AppCalendarMonthNavigation({
  navigation,
  displayedMonth,
  earliestMonth,
  latestMonth,
  onClose,
  onOpenYears,
  onChooseYear,
  onChooseMonth,
}: AppCalendarMonthNavigationProps) {
  const {
    locale,
    messages: { common, datePicker: messages },
  } = useAppLocale()
  const { mode, year } = navigation
  const [yearPage, setYearPage] = useState(() =>
    Math.floor((year - earliestMonth.year) / YEARS_PER_PAGE),
  )
  const preferredOptionRef = useRef<HTMLButtonElement>(null)
  const yearRangeRef = useRef<HTMLButtonElement>(null)
  const lastPage = Math.floor((latestMonth.year - earliestMonth.year) / YEARS_PER_PAGE)
  const currentPage = Math.min(yearPage, lastPage)
  const firstYear = earliestMonth.year + currentPage * YEARS_PER_PAGE
  const lastYear = Math.min(firstYear + YEARS_PER_PAGE - 1, latestMonth.year)
  const yearFormatter = new Intl.NumberFormat(locale, { useGrouping: false })
  const yearRange =
    firstYear === lastYear
      ? yearFormatter.format(firstYear)
      : `${yearFormatter.format(firstYear)}–${yearFormatter.format(lastYear)}`
  const yearTitle = new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    year: 'numeric',
  })
    .formatToParts(appDateToLocalDate({ year, month: 1, day: 1 }))
    .map((part) => (part.type === 'year' ? yearFormatter.format(year) : part.value))
    .join('')
  const monthFormatter = new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    month: 'short',
  })
  const fullMonthFormatter = new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    month: 'long',
  })
  const minMonth = year === earliestMonth.year ? earliestMonth.month : 1
  const maxMonth = year === latestMonth.year ? latestMonth.month : 12
  const focusedMonth = Math.max(minMonth, Math.min(displayedMonth.month, maxMonth))

  useEffect(() => {
    preferredOptionRef.current?.focus({ preventScroll: true })
  }, [mode, year])

  const moveYearPage = (nextPage: number) => {
    if (nextPage === 0 || nextPage === lastPage) yearRangeRef.current?.focus()
    setYearPage(nextPage)
  }

  return (
    <div
      aria-label={
        mode === 'year'
          ? messages.chooseYear
          : `${messages.chooseMonth} · ${yearFormatter.format(year)}`
      }
      className="app-calendar__chooser"
      role="group"
    >
      {mode === 'year' ? (
        <header className="app-calendar__header">
          <button
            aria-label={messages.previousYears}
            className="app-calendar__nav"
            disabled={currentPage === 0}
            onClick={() => moveYearPage(currentPage - 1)}
            type="button"
          >
            <ChevronLeft16Regular aria-hidden="true" />
          </button>
          <button
            aria-label={`${common.close} · ${messages.chooseYear} · ${yearRange}`}
            className="app-calendar__title-button app-calendar__chooser-title"
            onClick={onClose}
            ref={yearRangeRef}
            type="button"
          >
            <span aria-live="polite">{yearRange}</span>
            <ChevronUp16Regular aria-hidden="true" />
          </button>
          <button
            aria-label={messages.nextYears}
            className="app-calendar__nav"
            disabled={currentPage === lastPage}
            onClick={() => moveYearPage(currentPage + 1)}
            type="button"
          >
            <ChevronRight16Regular aria-hidden="true" />
          </button>
        </header>
      ) : (
        <header className="app-calendar__header">
          <button
            aria-label={`${messages.chooseYear} · ${yearTitle}`}
            className="app-calendar__title-button app-calendar__chooser-title"
            onClick={onOpenYears}
            type="button"
          >
            {yearTitle}
            <ChevronDown16Regular aria-hidden="true" />
          </button>
          <button
            aria-label={`${common.close} · ${messages.chooseMonth}`}
            className="app-calendar__nav"
            onClick={onClose}
            type="button"
          >
            <Dismiss16Regular aria-hidden="true" />
          </button>
        </header>
      )}
      <div className="app-calendar__choices">
        {mode === 'year'
          ? Array.from({ length: lastYear - firstYear + 1 }, (_, index) => {
              const option = firstYear + index
              return (
                <button
                  aria-current={option === year ? 'date' : undefined}
                  className="app-calendar__option"
                  key={option}
                  onClick={() => onChooseYear(option)}
                  ref={option === year ? preferredOptionRef : undefined}
                  type="button"
                >
                  {yearFormatter.format(option)}
                </button>
              )
            })
          : Array.from({ length: 12 }, (_, index) => {
              const month = index + 1
              const value = { year, month, day: 1 }
              const date = appDateToLocalDate(value)
              return (
                <button
                  aria-current={
                    year === displayedMonth.year && month === displayedMonth.month
                      ? 'date'
                      : undefined
                  }
                  aria-label={fullMonthFormatter.format(date)}
                  className="app-calendar__option"
                  disabled={month < minMonth || month > maxMonth}
                  key={month}
                  onClick={() => onChooseMonth(value)}
                  ref={month === focusedMonth ? preferredOptionRef : undefined}
                  type="button"
                >
                  {monthFormatter.format(date)}
                </button>
              )
            })}
      </div>
    </div>
  )
}
