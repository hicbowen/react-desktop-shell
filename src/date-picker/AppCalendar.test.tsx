// @vitest-environment jsdom

import { act, useState, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppLocaleContext } from '../localization/AppLocaleContext'
import { appLocaleSettings } from '../localization/localeSettings'
import { appLocaleMessages } from '../localization/messages'
import type { ResolvedAppLocale } from '../localization/types'
import { AppCalendar } from './AppCalendar'
import { getCalendarMonthDays } from './calendarMath'
import type { AppDateValue } from './types'
import './AppDatePicker.css'

function LocaleBoundary({
  children,
  locale = 'en-US',
}: {
  children: ReactNode
  locale?: ResolvedAppLocale
}) {
  const settings = appLocaleSettings[locale]
  return (
    <AppLocaleContext.Provider
      value={{
        locale,
        messages: appLocaleMessages[locale],
        firstDayOfWeek: settings.firstDayOfWeek,
        hourCycle: settings.hourCycle,
      }}
    >
      {children}
    </AppLocaleContext.Provider>
  )
}

function CalendarHarness({
  initialFocus = { year: 2026, month: 7, day: 16 },
  locale = 'en-US',
  maxValue = { year: 2027, month: 12, day: 31 },
  minValue = { year: 2025, month: 1, day: 1 },
  onSelect = () => undefined,
  unavailable,
  visibleMonths = 1,
}: {
  initialFocus?: AppDateValue
  locale?: ResolvedAppLocale
  maxValue?: AppDateValue
  minValue?: AppDateValue
  onSelect?: (value: AppDateValue) => void
  unavailable?: (value: AppDateValue) => boolean
  visibleMonths?: 1 | 2
}) {
  const [focusedDate, setFocusedDate] = useState(initialFocus)
  const [displayedMonth, setDisplayedMonth] = useState({
    ...initialFocus,
    day: 1,
  })

  return (
    <LocaleBoundary locale={locale}>
      <AppCalendar
        dialogLabel={appLocaleMessages[locale].datePicker.dialogLabel}
        displayedMonth={displayedMonth}
        focusedDate={focusedDate}
        isDateUnavailable={unavailable}
        maxValue={maxValue}
        minValue={minValue}
        onDateSelect={onSelect}
        onDisplayedMonthChange={setDisplayedMonth}
        onFocusedDateChange={setFocusedDate}
        showOutsideDays
        visibleMonths={visibleMonths}
      />
    </LocaleBoundary>
  )
}

describe('AppCalendar', () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(() => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean })
      .IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
    vi.useRealTimers()
  })

  const render = (node: React.ReactNode) =>
    act(() => root.render(node))
  const focused = () =>
    container.querySelector<HTMLButtonElement>('[tabindex="0"]')!
  const button = (label: string) =>
    Array.from(container.querySelectorAll('button')).find((item) =>
      (item.getAttribute('aria-label') ?? item.textContent) === label,
    )!
  const click = (label: string) => act(() => button(label).click())
  const keyDown = (key: string, shiftKey = false) =>
    act(() =>
      focused().dispatchEvent(
        new KeyboardEvent('keydown', {
          bubbles: true,
          cancelable: true,
          key,
          shiftKey,
        }),
      ),
    )

  it('generates a fixed 42-day grid using the configured week start', () => {
    const sunday = getCalendarMonthDays(
      { year: 2026, month: 7, day: 1 },
      0,
    )
    const monday = getCalendarMonthDays(
      { year: 2026, month: 7, day: 1 },
      1,
    )
    expect(sunday).toHaveLength(42)
    expect(sunday[0]).toEqual({ year: 2026, month: 6, day: 28 })
    expect(monday[0]).toEqual({ year: 2026, month: 6, day: 29 })
  })

  it('renders one roving tab stop and moves by day, week, and month', () => {
    render(<CalendarHarness />)
    expect(focused().dataset.date).toBe('2026-07-16')
    expect(container.querySelectorAll('[tabindex="0"]')).toHaveLength(1)

    keyDown('ArrowRight')
    expect(focused().dataset.date).toBe('2026-07-17')
    keyDown('ArrowDown')
    expect(focused().dataset.date).toBe('2026-07-24')
    keyDown('PageDown')
    expect(focused().dataset.date).toBe('2026-08-24')
    keyDown('PageUp', true)
    expect(focused().dataset.date).toBe('2025-08-24')
  })

  it('moves Home and End to the configured week boundaries', () => {
    render(<CalendarHarness locale="zh-CN" />)
    keyDown('Home')
    expect(focused().dataset.date).toBe('2026-07-13')
    keyDown('End')
    expect(focused().dataset.date).toBe('2026-07-19')
  })

  it('pages through years and jumps to a month without selecting a date', () => {
    const onSelect = vi.fn()
    render(
      <CalendarHarness
        initialFocus={{ year: 1920, month: 7, day: 31 }}
        maxValue={{ year: 1923, month: 12, day: 31 }}
        minValue={{ year: 1900, month: 3, day: 10 }}
        onSelect={onSelect}
      />,
    )

    click('Choose year · 1920')
    expect(document.activeElement).toBe(button('1920'))
    expect(button('Next years').closest('header')?.textContent).toBe('1912–1923')
    expect(container.querySelector('input')).toBeNull()
    expect(button('Next years').disabled).toBe(true)
    click('Previous years')
    expect(button('Previous years').disabled).toBe(true)
    expect(document.activeElement).toBe(button('Close · Choose year · 1900–1911'))
    click('1900')
    expect(button('Choose year · 1900').closest('header')?.textContent).toBe('1900')
    expect(button('January').disabled).toBe(true)
    expect(button('March').disabled).toBe(false)
    click('April')

    expect(focused().dataset.date).toBe('1900-04-30')
    expect(document.activeElement).toBe(focused())
    expect(onSelect).not.toHaveBeenCalled()
    keyDown('Enter')
    expect(onSelect).toHaveBeenCalledWith({ year: 1900, month: 4, day: 30 })
  })

  it('keeps the requested month visible in a two-month window at the upper bound', () => {
    render(
      <CalendarHarness
        maxValue={{ year: 2026, month: 10, day: 7 }}
        visibleMonths={2}
      />,
    )
    click('Choose month · July')
    click('Close · Choose month')
    expect(container.querySelector('.app-calendar__chooser')).toBeNull()
    expect(document.activeElement).toBe(button('Choose month · July'))
    click('Choose month · July')
    expect(button('November').disabled).toBe(true)
    click('October')
    expect(focused().dataset.date).toBe('2026-10-07')
    expect([...container.querySelectorAll('.app-calendar__title')].map((title) => title.textContent))
      .toEqual(['September 2026', 'October 2026'])
  })

  it('keeps a fully unavailable month on screen and restores focus to the month button', () => {
    render(<CalendarHarness unavailable={(date) => date.month === 8} />)
    click('Choose month · July')
    click('August')
    expect(document.activeElement).toBe(button('Choose month · August'))
    expect(container.querySelector<HTMLButtonElement>('[data-date="2026-08-16"]')?.disabled).toBe(true)
  })

  it('renders the earliest and latest ISO months without formatting out-of-range days', () => {
    render(
      <CalendarHarness
        initialFocus={{ year: 0, month: 1, day: 1 }}
        minValue={{ year: 0, month: 1, day: 1 }}
        maxValue={{ year: 9999, month: 12, day: 31 }}
      />,
    )
    expect(focused().dataset.date).toBe('0000-01-01')
    expect(button('Previous month').disabled).toBe(true)
    render(
      <CalendarHarness
        key="upper-bound"
        initialFocus={{ year: 9999, month: 12, day: 31 }}
        maxValue={{ year: 9999, month: 12, day: 31 }}
      />,
    )
    expect(focused().dataset.date).toBe('9999-12-31')
    expect(button('Next month').disabled).toBe(true)
  })

  it('skips unavailable dates and prevents their selection', () => {
    const onSelect = vi.fn()
    render(
      <CalendarHarness
        onSelect={onSelect}
        unavailable={(value) => value.day === 17}
      />,
    )
    const unavailable = container.querySelector<HTMLButtonElement>(
      '[data-date="2026-07-17"]',
    )!
    expect(unavailable.disabled).toBe(true)
    act(() => unavailable.click())
    expect(onSelect).not.toHaveBeenCalled()

    keyDown('ArrowRight')
    expect(focused().dataset.date).toBe('2026-07-18')
    keyDown('Enter')
    expect(onSelect).toHaveBeenCalledWith({
      year: 2026,
      month: 7,
      day: 18,
    })
  })

  it('marks selected, range, and preview states internally', () => {
    render(
      <LocaleBoundary>
        <AppCalendar
          dialogLabel="Date picker"
          displayedMonth={{ year: 2026, month: 7, day: 1 }}
          focusedDate={{ year: 2026, month: 7, day: 1 }}
          onDateSelect={() => undefined}
          onDisplayedMonthChange={() => undefined}
          onFocusedDateChange={() => undefined}
          previewRange={{
            start: { year: 2026, month: 7, day: 10 },
            end: { year: 2026, month: 7, day: 12 },
          }}
          selectedRange={{
            start: { year: 2026, month: 7, day: 1 },
            end: { year: 2026, month: 7, day: 3 },
          }}
          showOutsideDays={false}
          visibleMonths={1}
        />
      </LocaleBoundary>,
    )

    expect(
      container
        .querySelector('[data-date="2026-07-01"]')
        ?.classList.contains('app-calendar__day--range-start'),
    ).toBe(true)
    expect(
      container
        .querySelector('[data-date="2026-07-02"]')
        ?.classList.contains('app-calendar__day--range-middle'),
    ).toBe(true)
    expect(
      container
        .querySelector('[data-date="2026-07-03"]')
        ?.classList.contains('app-calendar__day--range-end'),
    ).toBe(true)
    expect(
      container
        .querySelector('[data-date="2026-07-01"]')
        ?.classList.contains('app-calendar__day--selected'),
    ).toBe(true)
    expect(
      container
        .querySelector('[data-date="2026-07-02"]')
        ?.classList.contains('app-calendar__day--selected'),
    ).toBe(false)
    expect(
      container
        .querySelector('[data-date="2026-07-02"]')
        ?.getAttribute('aria-selected'),
    ).toBe('true')
    expect(
      container
        .querySelector('[data-date="2026-07-03"]')
        ?.classList.contains('app-calendar__day--selected'),
    ).toBe(true)
    expect(
      container
        .querySelector('[data-date="2026-07-11"]')
        ?.classList.contains('app-calendar__day--preview-middle'),
    ).toBe(true)
    expect(
      container.querySelector<HTMLButtonElement>(
        '[data-date="2026-06-28"]',
      )?.disabled,
    ).toBe(true)
  })

  it('renders two months with shared navigation', () => {
    render(<CalendarHarness visibleMonths={2} />)
    const dialog = container.querySelector<HTMLElement>('[role="dialog"]')!
    const title = document.getElementById(
      dialog.getAttribute('aria-labelledby')!,
    )
    expect(container.querySelectorAll('.app-calendar__grid')).toHaveLength(2)
    expect(container.querySelectorAll('.app-calendar__nav')).toHaveLength(2)
    expect(container.textContent).toContain('July 2026')
    expect(container.textContent).toContain('August 2026')
    expect(title?.textContent).toContain('July 2026')
    expect(title?.textContent).toContain('August 2026')
  })

  it('stops month and keyboard navigation at min and max values', () => {
    render(
      <CalendarHarness
        maxValue={{ year: 2026, month: 8, day: 24 }}
        minValue={{ year: 2026, month: 7, day: 8 }}
      />,
    )

    const navigation = container.querySelectorAll<HTMLButtonElement>(
      '.app-calendar__nav',
    )
    expect(navigation[0]?.disabled).toBe(true)
    expect(navigation[1]?.disabled).toBe(false)

    act(() => navigation[1]?.click())
    expect(container.textContent).toContain('August 2026')
    expect(navigation[0]?.disabled).toBe(false)
    expect(navigation[1]?.disabled).toBe(true)

    keyDown('PageDown')
    expect(focused().dataset.date).toBe('2026-08-24')
    keyDown('PageDown', true)
    expect(focused().dataset.date).toBe('2026-08-24')
  })

  it('keeps the complete two-month window within date limits', () => {
    render(
      <CalendarHarness
        maxValue={{ year: 2026, month: 9, day: 30 }}
        minValue={{ year: 2026, month: 7, day: 1 }}
        visibleMonths={2}
      />,
    )

    const navigation = container.querySelectorAll<HTMLButtonElement>(
      '.app-calendar__nav',
    )
    expect(navigation[0]?.disabled).toBe(true)
    expect(navigation[1]?.disabled).toBe(false)

    act(() => navigation[1]?.click())
    expect(container.textContent).toContain('August 2026')
    expect(container.textContent).toContain('September 2026')
    expect(navigation[0]?.disabled).toBe(false)
    expect(navigation[1]?.disabled).toBe(true)
  })

  it('renders range decoration only in the owning month', () => {
    render(
      <LocaleBoundary>
        <AppCalendar
          dialogLabel="Date range picker"
          displayedMonth={{ year: 2026, month: 7, day: 1 }}
          focusedDate={{ year: 2026, month: 7, day: 31 }}
          onDateSelect={() => undefined}
          onDisplayedMonthChange={() => undefined}
          onFocusedDateChange={() => undefined}
          selectedRange={{
            start: { year: 2026, month: 7, day: 31 },
            end: { year: 2026, month: 8, day: 2 },
          }}
          showOutsideDays
          visibleMonths={2}
        />
      </LocaleBoundary>,
    )

    const july31 = container.querySelectorAll('[data-date="2026-07-31"]')
    const august1 = container.querySelectorAll('[data-date="2026-08-01"]')
    const august2 = container.querySelectorAll('[data-date="2026-08-02"]')

    expect(july31).toHaveLength(2)
    expect(august1).toHaveLength(2)
    expect(august2).toHaveLength(2)
    expect(
      [...july31].filter((day) =>
        day.classList.contains('app-calendar__day--range-start'),
      ),
    ).toHaveLength(1)
    expect(
      [...august1].filter((day) =>
        day.classList.contains('app-calendar__day--range-middle'),
      ),
    ).toHaveLength(1)
    expect(
      [...august2].filter((day) =>
        day.classList.contains('app-calendar__day--range-end'),
      ),
    ).toHaveLength(1)
  })

  it('marks today only in the owning month', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 6, 30, 12))

    render(<CalendarHarness visibleMonths={2} />)

    const july30 = container.querySelectorAll('[data-date="2026-07-30"]')
    expect(july30).toHaveLength(2)
    expect(
      [...july30].filter(
        (day) => day.getAttribute('aria-current') === 'date',
      ),
    ).toHaveLength(1)
  })

  it('uses locale-specific month and weekday ordering', () => {
    render(<CalendarHarness locale="zh-CN" />)
    expect(container.querySelector('th')?.textContent).toBe('一')
    expect(container.textContent).toContain('2026年7月')

    render(<CalendarHarness locale="en-US" />)
    expect(container.querySelector('th')?.textContent).toBe('S')
    expect(container.textContent).toContain('July 2026')
  })

  it('removes the second month from focus navigation when reduced to one', () => {
    render(<CalendarHarness visibleMonths={2} />)
    expect(container.querySelectorAll('.app-calendar__grid')).toHaveLength(2)

    render(<CalendarHarness visibleMonths={1} />)
    expect(container.querySelectorAll('.app-calendar__grid')).toHaveLength(1)
    expect(container.querySelectorAll('[tabindex="0"]')).toHaveLength(1)
    expect(document.activeElement).toBe(focused())
  })
})
