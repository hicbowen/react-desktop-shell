import type { CSSProperties, ReactNode } from 'react'

export type { AppButtonAppearance, AppButtonProps, AppButtonSize, AppIconButtonProps } from './button/types'
export type { AppAvatarProps, AppAvatarSize, AppPersonaProps, AppPresenceStatus } from './avatar/types'
export type { AppDividerProps, AppSeparatorProps } from './divider/types'
export type { AppLinkProps } from './link/types'
export type { AppCopyableTextProps } from './copyable-text/types'
export type { AppDropDownButtonProps } from './dropdown-button/types'
export type { AppInlineEditHandle, AppInlineEditProps, AppInlineEditSelection } from './inline-edit/types'
export type { AppNotification, AppNotificationAction, AppNotificationCenterProps, AppNotificationIndicatorProps, AppNotificationStatus } from './notification-center/types'
export type { AppEmptyStateLayout, AppEmptyStateProps, AppEmptyStateSize, AppEmptyStateSlot, AppEmptyStateVisual } from './empty-state/types'
export type { AppFieldProps } from './field/types'
export type { AppProgressBarProps, AppProgressRingProps, AppStatusBadgeProps } from './progress/types'
export type { AppTagAppearance, AppTagColor, AppTagProps } from './tag/types'
export type { AppCascaderOption, AppCascaderProps } from './cascader/types'
export type { AppSliderMark, AppSliderProps } from './slider/types'
export type { AppTextAreaProps, AppTextBoxProps } from './text-input/types'
export type { AppComboBoxOption, AppComboBoxProps } from './combo-box/types'
export type { AppAutoCompleteOption, AppAutoCompleteProps } from './auto-complete/types'
export type {
  AppCheckBoxProps,
  AppCheckBoxGroupOption,
  AppCheckBoxGroupProps,
  AppRadioGroupOption,
  AppRadioGroupProps,
  AppSegmentedControlOption,
  AppSegmentedControlProps,
  AppToggleSwitchProps,
} from './selection-controls/types'
export type { AppNumberBoxProps, AppNumberBoxSpinButtonPlacement } from './number-box/types'
export type { AppSelectOption, AppSelectProps } from './select/types'
export type { AppCompactGroupProps, AppControlAddonProps } from './compact-group/types'
export type {
  AppListViewItemProps,
  AppListViewProps,
  AppListViewVirtualizationOptions,
} from './list-view/types'
export type {
  AppExpanderAppearance,
  AppExpanderGroupExpansionMode,
  AppExpanderGroupProps,
  AppExpanderGroupValue,
  AppExpanderProps,
} from './expander/types'
export type { AppHoverCardProps } from './hover-card/types'
export type { AppConfirmPopoverProps, AppPopoverProps } from './popover/types'
export type { AppSpotlightSurfaceProps } from './spotlight-surface/types'
export type { AppAiRunStatus, AppAiRunIndicatorProps, AppAiComposerAppearance, AppAiComposerProps, AppAiMarkdownComponents, AppAiMarkdownProps, AppChangeReviewCardProps, AppChangeReviewFile, AppChangeReviewStatus, AppPromptSuggestion, AppPromptSuggestionsProps, AppToolActivityStatus, AppToolActivityProps, AppToolCallCardProps, AppToolCallGroupItem, AppToolCallGroupProps, AppToolCallStatus } from './ai/types'
export type { AppConversationMessageItem, AppConversationMessageProps, AppConversationMessageRole, AppConversationThreadProps, AppConversationViewportProps } from './conversation/types'
export type { AppQuickAskProps } from './quick-ask/types'
export type {
  AppDatePickerProps,
  AppCalendarProps,
  AppDateRangePickerProps,
  AppDateRangeValue,
  AppDateValue,
  AppMonthDayPickerProps,
  AppMonthDayValue,
} from './date-picker/types'
export type {
  AppTimePickerProps,
  AppTimeRangePickerProps,
  AppTimeRangeValue,
  AppTimeValue,
} from './time-picker/types'

export type {
  AppCardAppearance,
  AppCardFooterProps,
  AppCardGroupProps,
  AppCardHeaderProps,
  AppCardOrientation,
  AppCardPadding,
  AppCardProps,
} from './card'
export type { AppCarouselLayout, AppCarouselProps, AppCarouselSlide } from './carousel'
export type {
  AppClipboardAdapter,
  AppContextMenuActionItem,
  AppContextMenuApi,
  AppContextMenuItem,
  AppContextMenuMode,
  AppContextMenuOpenOptions,
  AppContextMenuProps,
  AppContextMenuSeparatorItem,
  AppContextMenuSubmenuItem,
} from './context-menu/types'
export type {
  AppDialogProps,
  AppMessageBox,
  AppMessageBoxButton,
  AppMessageBoxConfirmOptions,
  AppMessageBoxOptions,
} from './dialog/types'
export type { AppInfoBarProps, AppInfoBarStatus } from './info-bar/types'
export type { AppFileDropOverlayProps } from './file-drop-overlay/types'
export type { FileDropRejectionReason } from './file-drop-overlay/fileAcceptance'
export type {
  AppMenuFlyoutEntry,
  AppMenuFlyoutItem,
  AppMenuFlyoutProps,
  AppMenuFlyoutSeparator,
  AppMenuFlyoutSubmenu,
} from './menu-flyout/types'
export type {
  AppSettingsGroupProps,
  AppSettingsRowProps,
} from './settings/types'
export type {
  AppRailProps,
  RailEntry,
  RailGroup,
  RailItem,
  RailLinkItem,
  RailSubmenu,
} from './navigation/types'
export type {
  AppSelectorBarItem,
  AppSelectorBarProps,
  AppSelectorPanelMountStrategy,
  AppSelectorPanelProps,
  AppSelectorPanelsMotion,
  AppSelectorPanelsProps,
} from './selector-bar'
export type {
  AppScrollAreaGutter,
  AppScrollAreaOrientation,
  AppScrollAreaProps,
  AppScrollAreaScrollbar,
} from './scroll-area'
export type {
  AppShellProps,
  AppShellSidebarOptions,
  AppTheme,
  PaneDisplayMode,
} from './shell/types'
export type {
  AppThemePreset,
  AppThemeTokenOverrides,
  AppThemeTokens,
} from './theme'
export type { AppSplitButtonProps } from './split-button/types'
export type {
  AppTeachingTipAction,
  AppTeachingTipProps,
} from './teaching-tip/types'
export type {
  AppToast,
  AppToastAction,
  AppToastHostOptions,
  AppToastId,
  AppToastOptions,
  AppToastShortcutOptions,
  AppToastStatus,
  AppToastUpdateOptions,
} from './toast/types'
export type { AppToolbarAction, AppToolbarAppearance, AppToolbarProps } from './toolbar/types'
export type { AppTooltipPlacement, AppTooltipProps } from './tooltip/types'
export type { AppWizardProps, AppWizardStep } from './wizard/types'
export type {
  AppFormApi,
  AppFormColumns,
  AppFormDeepPartial,
  AppFormError,
  AppFormErrorMap,
  AppFormErrorSummaryProps,
  AppFormErrorValue,
  AppFormFieldMeta,
  AppFormFieldProps,
  AppFormFieldSpan,
  AppFormFieldRegistration,
  AppFormFieldRenderProps,
  AppFormFieldValidator,
  AppFormFieldValidators,
  AppFormLayoutMode,
  AppFormLabelAlign,
  AppFormListField,
  AppFormListProps,
  AppFormListRenderProps,
  AppFormName,
  AppFormNameSegment,
  AppFormOptions,
  AppFormProps,
  AppFormResponsive,
  AppFormResponsiveValue,
  AppFormSectionProps,
  AppFormSetValueOptions,
  AppFormState,
  AppFormSubmitContext,
  AppFormValidationContext,
  AppFormValidationResult,
  AppFormValidators,
} from './form/types'

export type AppPageLayout = 'flow' | 'fill'

export interface AppPageProps {
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children?: ReactNode
  sidePane?: ReactNode
  layout?: AppPageLayout
  animated?: boolean
  className?: string
  style?: CSSProperties
  contentClassName?: string
  contentStyle?: CSSProperties
}

export interface AppSidePaneProps {
  open: boolean
  title?: ReactNode
  children: ReactNode
  width?: number
  defaultWidth?: number
  minWidth?: number
  maxWidth?: number
  resizable?: boolean
  onWidthChange?: (width: number) => void
  onClose?: () => void
  footer?: ReactNode
  className?: string
  style?: CSSProperties
}

export interface AppTitleBarProps {
  leading?: ReactNode
  title?: ReactNode
  icon?: ReactNode
  center?: ReactNode
  actions?: ReactNode
  onMinimize?: () => void
  maximized?: boolean
  onToggleMaximize?: () => void
  onClose?: () => void
  showMinimize?: boolean
  showMaximize?: boolean
  showClose?: boolean
  className?: string
  style?: CSSProperties
}
