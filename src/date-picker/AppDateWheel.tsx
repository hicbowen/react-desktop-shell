import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'
import { AppButton } from '../button/AppButton'
import { useAppLocale } from '../localization/useAppLocale'
import { isCalendarDateDisabled } from './calendarMath'
import { appDateToLocalDate, clampAppDate, getDaysInMonth } from './dateMath'
import type { AppDateValue } from './types'

const rowHeight = 32
const rowsOnEachSide = 2
const windowRadius = 5

interface DateWheelColumnProps {
  label: string
  options: number[]
  value?: number
  format: (value: number) => string
  onChange: (value: number) => void
  pageSize?: number
  editLabel?: string
  readOnly: boolean
}

function DateWheelColumn({
  label,
  options,
  value,
  format,
  onChange,
  pageSize = 5,
  editLabel,
  readOnly,
}: DateWheelColumnProps) {
  const id = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [editedValue, setEditedValue] = useState<string | null>(null)
  const editing = editedValue !== null
  const editable = Boolean(editLabel) && !readOnly
  const selectedIndex = value === undefined ? -1 : options.indexOf(value)
  const [visibleIndex, setVisibleIndex] = useState(Math.max(0, selectedIndex))
  const scrolledIndex = useRef(-1)
  const settleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list || scrolledIndex.current === selectedIndex) return
    clearTimeout(settleTimer.current)
    scrolledIndex.current = selectedIndex
    list.scrollTop = Math.max(0, selectedIndex) * rowHeight
    setVisibleIndex(Math.max(0, selectedIndex))
  }, [selectedIndex])

  useEffect(() => () => clearTimeout(settleTimer.current), [])

  useLayoutEffect(() => {
    if (editing) {
      inputRef.current?.focus({ preventScroll: true })
      inputRef.current?.select()
    }
  }, [editing])

  const startEditing = () => {
    if (!editable || value === undefined) return
    clearTimeout(settleTimer.current)
    if (listRef.current) listRef.current.scrollTop = selectedIndex * rowHeight
    setEditedValue(String(value))
  }

  const finishEditing = (input: string) => {
    const next = Number(input)
    if (/^\d+$/.test(input) && options.includes(next)) onChange(next)
    setEditedValue(null)
  }

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    if (readOnly || !options.length) return
    if (editable && (event.key === 'Enter' || event.key === 'F2')) {
      event.preventDefault()
      startEditing()
      return
    }
    const index = Math.max(0, selectedIndex)
    let nextIndex: number
    switch (event.key) {
      case 'ArrowUp':
        nextIndex = index - 1
        break
      case 'ArrowDown':
        nextIndex = index + 1
        break
      case 'PageUp':
        nextIndex = index - pageSize
        break
      case 'PageDown':
        nextIndex = index + pageSize
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = options.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    onChange(options[Math.max(0, Math.min(options.length - 1, nextIndex))]!)
  }

  const first = Math.max(0, visibleIndex - windowRadius)
  const end = Math.min(options.length, visibleIndex + windowRadius + 1)

  return (
    <div>
      <div className="app-picker-panel__label" id={id}>
        {label}
      </div>
      <div
        className="app-date-wheel__track app-picker-panel__track"
        style={{ '--app-picker-option-height': `${rowHeight}px` } as CSSProperties}
      >
        <div
          aria-activedescendant={
            selectedIndex >= first && selectedIndex < end ? `${id}-${value}` : undefined
          }
          aria-labelledby={id}
          aria-readonly={readOnly || undefined}
          aria-keyshortcuts={editable ? 'Enter F2' : undefined}
          className="app-date-wheel__list app-picker-panel__focus"
          data-editing={editing || undefined}
          onKeyDown={move}
          onScroll={(event) => {
            if (readOnly || editing || !options.length) return
            const list = event.currentTarget
            const index = Math.max(
              0,
              Math.min(options.length - 1, Math.round(list.scrollTop / rowHeight)),
            )
            setVisibleIndex(index)
            if (scrolledIndex.current !== index) {
              scrolledIndex.current = index
              onChange(options[index]!)
            }
            clearTimeout(settleTimer.current)
            settleTimer.current = setTimeout(() => {
              list.scrollTop = index * rowHeight
            }, 120)
          }}
          ref={listRef}
          role="listbox"
          tabIndex={options.length ? 0 : -1}
        >
          <div
            className="app-date-wheel__options"
            style={{ height: (options.length + rowsOnEachSide * 2) * rowHeight }}
          >
            {options.slice(first, end).map((option, index) => (
              <button
                aria-label={
                  editable && option === value
                    ? `${format(option)} · ${editLabel}`
                    : undefined
                }
                aria-posinset={first + index + 1}
                aria-selected={option === value}
                aria-setsize={options.length}
                className="app-date-wheel__option app-picker-panel__option"
                data-editable={editable && option === value ? true : undefined}
                id={`${id}-${option}`}
                key={option}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  if (editable && option === value) {
                    startEditing()
                    return
                  }
                  listRef.current?.focus({ preventScroll: true })
                  if (!readOnly) onChange(option)
                }}
                role="option"
                style={{ top: (first + index + rowsOnEachSide) * rowHeight }}
                tabIndex={-1}
                title={editable && option === value ? editLabel : undefined}
                type="button"
              >
                {format(option)}
              </button>
            ))}
          </div>
        </div>
        {editing && (
          <input
            aria-label={editLabel}
            className="app-date-wheel__edit app-picker-panel__option app-picker-panel__option--editing"
            inputMode="numeric"
            maxLength={4}
            onBlur={(event) => finishEditing(event.currentTarget.value)}
            onChange={(event) => setEditedValue(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                listRef.current?.focus({ preventScroll: true })
              }
            }}
            ref={inputRef}
            type="text"
            value={editedValue}
          />
        )}
      </div>
    </div>
  )
}

interface AppDateWheelProps {
  initialValue: AppDateValue
  minValue?: AppDateValue
  maxValue?: AppDateValue
  isDateUnavailable?: (date: AppDateValue) => boolean
  monthDay: boolean
  readOnly: boolean
  onApply: (date: AppDateValue) => void
  onCancel: () => void
}

function numericOptions(min: number, max: number) {
  return Array.from({ length: max - min + 1 }, (_, index) => min + index)
}

export function AppDateWheel({
  initialValue,
  minValue,
  maxValue,
  isDateUnavailable,
  monthDay,
  readOnly,
  onApply,
  onCancel,
}: AppDateWheelProps) {
  const {
    locale,
    messages: { common, datePicker: messages },
  } = useAppLocale()
  const [draft, setDraft] = useState(() =>
    clampAppDate(initialValue, minValue, maxValue),
  )
  const panelRef = useRef<HTMLDivElement>(null)
  const firstYear = minValue?.year ?? 0
  const lastYear = maxValue?.year ?? 9999
  const years = useMemo(
    () => numericOptions(firstYear, lastYear),
    [firstYear, lastYear],
  )
  const current = clampAppDate(draft, minValue, maxValue)
  const { year, month } = current
  const months = numericOptions(
    year === minValue?.year ? minValue.month : 1,
    year === maxValue?.year ? maxValue.month : 12,
  )
  const days = numericOptions(1, getDaysInMonth(year, month)).filter(
    (day) =>
      !isCalendarDateDisabled(
        { year, month, day },
        minValue,
        maxValue,
        isDateUnavailable,
      ),
  )
  const day = days.reduce<number | undefined>(
    (nearest, option) =>
      nearest === undefined ||
      Math.abs(option - draft.day) < Math.abs(nearest - draft.day)
        ? option
        : nearest,
    undefined,
  )

  const changeYear = (nextYear: number) =>
    setDraft((previous) => ({ ...previous, year: nextYear }))
  const numberFormatter = new Intl.NumberFormat(locale, { useGrouping: false })
  const monthFormatter = new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    month: 'short',
  })
  const columns = {
    year: {
      label: messages.yearLabel,
      options: years,
      value: year,
      onChange: changeYear,
      format: numberFormatter.format,
      pageSize: 10,
      editLabel: messages.jumpToYear,
    },
    month: {
      label: messages.monthLabel,
      options: months,
      value: month,
      onChange: (nextMonth: number) =>
        setDraft((previous) => ({ ...previous, month: nextMonth })),
      format: (option: number) =>
        monthFormatter.format(appDateToLocalDate({ year, month: option, day: 1 })),
    },
    day: {
      label: messages.dayLabel,
      options: days,
      value: day,
      onChange: (nextDay: number) =>
        setDraft((previous) => ({ ...previous, day: nextDay })),
      format: numberFormatter.format,
    },
  }
  const columnOrder = new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    year: monthDay ? undefined : 'numeric',
    month: 'numeric',
    day: 'numeric',
  })
    .formatToParts(appDateToLocalDate({ year, month, day: 1 }))
    .flatMap(({ type }) =>
      type === 'year' || type === 'month' || type === 'day' ? [type] : [],
    )

  useEffect(() => {
    panelRef.current
      ?.querySelector<HTMLElement>('[role="listbox"][tabindex="0"]')
      ?.focus({ preventScroll: true })
  }, [])

  return (
    <div
      aria-label={monthDay ? messages.monthDayPlaceholder : messages.dialogLabel}
      className="app-date-wheel"
      ref={panelRef}
      role="dialog"
    >
      <div className="app-date-wheel__columns app-picker-panel">
        {columnOrder.map((column) => (
          <DateWheelColumn key={column} {...columns[column]} readOnly={readOnly} />
        ))}
      </div>
      {day === undefined && (
        <div className="app-date-wheel__empty" role="status">
          {messages.noAvailableDate}
        </div>
      )}
      <footer className="app-picker-panel__footer">
        <AppButton className="app-picker-panel__action" onClick={onCancel}>
          {readOnly ? common.close : common.cancel}
        </AppButton>
        {!readOnly && (
          <AppButton
            appearance="primary"
            className="app-picker-panel__action"
            disabled={day === undefined}
            onClick={() => {
              if (day !== undefined) onApply({ year, month, day })
            }}
          >
            {common.confirm}
          </AppButton>
        )}
      </footer>
    </div>
  )
}
