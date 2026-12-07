import type { CSSProperties } from 'react'

export interface AppMonthDayValue {
  month: number
  day: number
}

export interface AppDateValue extends AppMonthDayValue {
  year: number
}

export interface AppDateRangeValue {
  start: AppDateValue
  end: AppDateValue
}

export type AppWeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface AppCalendarProps {
  value?: AppDateValue | null
  defaultValue?: AppDateValue | null
  onValueChange?: (value: AppDateValue) => void
  displayedMonth?: AppDateValue
  defaultDisplayedMonth?: AppDateValue
  onDisplayedMonthChange?: (value: AppDateValue) => void
  minValue?: AppDateValue
  maxValue?: AppDateValue
  isDateUnavailable?: (value: AppDateValue) => boolean
  showOutsideDays?: boolean
  visibleMonths?: 1 | 2
  disabled?: boolean
  ariaLabel?: string
  className?: string
  style?: CSSProperties
}

interface AppDatePickerBaseProps<Value> {
  value?: Value | null
  defaultValue?: Value | null
  onValueChange?: (value: Value | null) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  minValue?: Value
  maxValue?: Value
  isDateUnavailable?: (value: Value) => boolean
  allowClear?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  invalid?: boolean
  name?: string
  id?: string
  className?: string
  style?: CSSProperties
}

export interface AppDatePickerProps extends AppDatePickerBaseProps<AppDateValue> {
  precision?: 'date'
  pickerMode?: 'calendar' | 'wheel'
  showOutsideDays?: boolean
}

export interface AppMonthDayPickerProps extends AppDatePickerBaseProps<AppMonthDayValue> {
  precision: 'month-day'
  pickerMode?: 'wheel'
}

export interface AppDateRangePickerProps {
  value?: AppDateRangeValue | null
  defaultValue?: AppDateRangeValue | null
  onValueChange?: (value: AppDateRangeValue | null) => void
  commitMode?: 'explicit' | 'auto'
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  minValue?: AppDateValue
  maxValue?: AppDateValue
  isDateUnavailable?: (value: AppDateValue) => boolean
  minDuration?: number
  maxDuration?: number
  allowClear?: boolean
  showOutsideDays?: boolean
  visibleMonths?: 1 | 2 | 'responsive'
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  invalid?: boolean
  startName?: string
  endName?: string
  id?: string
  className?: string
  style?: CSSProperties
}
