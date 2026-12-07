# Component and API reference

> For installation, package entry points, and a short project overview, see the
> [main README](../README.md). This document contains the detailed component
> guides and API reference.

A lightweight native-like desktop app shell for building React desktop applications.

## Installation

```bash
npm install react-desktop-shell
```

The root entry keeps the complete, backwards-compatible API. Applications that
only need part of the library can use the domain entry points so their bundler
does not need to traverse unrelated AI, data-grid, or form modules:

```tsx
import { AppShell, AppButton } from 'react-desktop-shell/core'
import { AppTextBox, AppSelect } from 'react-desktop-shell/forms'

import 'react-desktop-shell/core/style.css'
import 'react-desktop-shell/forms/style.css'
```

Available domain entries are `core`, `forms`, `navigation`, `feedback`, `data`,
and `ai`. Import `core/style.css` once when using domain styles; the other
domain styles contain only their own component rules. The aggregate
`react-desktop-shell/style.css` entry remains available for applications that
prefer a single stylesheet.

The basic example uses `lucide-react` for icons. Install it separately with
`npm install lucide-react`, or replace those icons with your preferred icon
library. Lucide is not required by `react-desktop-shell`.

## Fluent design alignment

The component library uses a Fluent-aligned token layer for desktop surfaces;
it is an implementation guideline for this library, not a replacement for the
official Fluent UI React styles.

The core geometry and rhythm are:

- Control radius: `--rds-radius-control` (4px)
- Overlay radius: `--rds-radius-overlay` (8px)
- Spacing: `--rds-space-1` through `--rds-space-4` (4/8/12/16px)
- Control heights: `--rds-control-height-standard` (32px) and
  `--rds-control-height-compact` (28px)
- Control icon slot: `--rds-control-icon-size` (16px)
- Body text: `--rds-font-size-body` / `--rds-line-height-body` (14/20px)
- Caption text: `--rds-font-size-caption` / `--rds-line-height-caption` (12/16px)

Use the shared `--rds-state-*` variables for hover, pressed, selected, focus,
and disabled states. Keep component-specific variables as compatibility hooks,
but make their defaults resolve to the shared tokens so light, dark, system, and
forced-colors themes remain coherent.

## Basic Usage

```tsx
import { useState } from 'react'
import { FileText, Home, Settings, Wrench } from 'lucide-react'

import { AppPage, AppRail, AppShell, AppTitleBar } from 'react-desktop-shell'
import 'react-desktop-shell/style.css'

function App() {
  const [active, setActive] = useState('home')
  const [maximized, setMaximized] = useState(false)

  return (
    <AppShell
      title="My App"
      sidebar={{
        displayMode: 'auto',
      }}
      titleBar={
        <AppTitleBar
          actions={<ToolbarActions />}
          onMinimize={handleMinimize}
          maximized={maximized}
          onToggleMaximize={() => setMaximized((current) => !current)}
          onClose={handleClose}
        />
      }
      rail={
        <AppRail
          value={active}
          onValueChange={setActive}
          items={[
            {
              key: 'home',
              label: 'Home',
              icon: <Home size={16} />,
            },
            {
              type: 'group',
              label: 'Workspace',
            },
            {
              key: 'files',
              label: 'Files',
              icon: <FileText size={16} />,
            },
            {
              key: 'tools',
              label: 'Tools',
              icon: <Wrench size={16} />,
              disabled: true,
            },
          ]}
          footerItems={[
            {
              key: 'settings',
              label: 'Settings',
              icon: <Settings size={16} />,
            },
          ]}
        />
      }
    >
      <AppPage
        key={active}
        title={currentPage.title}
        description={currentPage.description}
        actions={currentPage.actions}
      >
        <CurrentPage />
      </AppPage>
    </AppShell>
  )
}
```

## App Shell

`AppShell` composes the app identity, pane toggle, title bar, navigation rail,
and content area into a full-height desktop shell. The title bar spans the full
window and keeps the app identity and pane toggle stable while the navigation
rail switches between expanded, compact, and minimal modes.

To match native desktop applications, text selection and the text cursor are
disabled by default inside `AppShell`. Text inputs, textareas, and editable
content remain selectable. Add `className="app-shell__selectable"` or
`data-app-selectable="true"` to copyable content such as article text, logs, or
code output.

```tsx
<AppShell
  theme="system"
  title="My App"
  sidebar={{ displayMode: 'auto' }}
  titleBar={<AppTitleBar />}
  rail={<AppRail value={active} items={items} onValueChange={setActive} />}
>
  <HomePage />
</AppShell>
```

## Theme

`AppShell` separates the light/dark color scheme from the accent color preset.

```tsx
<AppShell theme="system">...</AppShell>
<AppShell theme="light">...</AppShell>
<AppShell theme="dark">...</AppShell>
```

`system` is the default theme and follows the operating system color scheme through `prefers-color-scheme`. The theme is scoped to `AppShell` and does not modify `html`, `body`, or global application theme state.

Use `themePreset` to switch between the built-in `blue`, `teal`, `green`,
`violet`, `orange`, and `rose` accent palettes independently from the color
scheme. `blue` is the default and preserves the original AppShell palette.

```tsx
<AppShell theme="system" themePreset="violet">...</AppShell>
```

For a custom brand palette, use `defineAppTheme` and `themeTokens`. `common`
tokens apply to both schemes before the mode-specific tokens. Supplying only
`accentColor` also derives hover, pressed, active-background, focus-ring, and
info colors. Supply `accentTextColor` when the default white or near-black text
does not provide enough contrast for the chosen accent.

```tsx
import { AppShell, defineAppTheme } from 'react-desktop-shell'

const brandTheme = defineAppTheme({
  light: {
    accentColor: '#6d5ce7',
    contentBg: '#faf9ff',
  },
  dark: {
    accentColor: '#b9adff',
    contentBg: '#252330',
  },
})

<AppShell theme="system" themeTokens={brandTheme}>...</AppShell>
```

Theme selection is controlled state. AppShell does not persist either setting;
applications can store `theme` and `themePreset` using their preferred state or
settings layer.

## Provider and desktop adapters

Use `AppProvider` when components need themes, localization, overlays, dialogs,
toasts, or application context menus without rendering the full shell. `AppShell`
uses the same provider services internally, so existing applications do not need
an additional wrapper.

```tsx
<AppProvider
  locale="fr-FR"
  messages={{
    common: { confirm: 'Confirmer', cancel: 'Annuler' },
  }}
  theme="dark"
>
  <SettingsPanel />
</AppProvider>
```

Desktop hosts can provide native capabilities once instead of configuring each
component separately. Component-level adapters and callbacks continue to take
precedence.

```tsx
<AppProvider
  platform={{
    clipboard: nativeClipboard,
    filePicker: nativeFilePicker,
    window: {
      minimize: () => hostWindow.minimize(),
      toggleMaximize: () => hostWindow.toggleMaximize(),
      close: () => hostWindow.close(),
    },
  }}
>
  <Application />
</AppProvider>
```

Custom locale names are supported. Unspecified messages fall back to English;
`messages`, `firstDayOfWeek`, and `hourCycle` can override the fallback.

## AppSelectorBar

`AppSelectorBar` switches between a small number of mutually exclusive views or
data sets within the current page. Selection is shown with a short Fluent-style
indicator instead of a filled segmented-control surface. It owns selection,
keyboard interaction, and presentation only; it does not own business panels or
silently choose whether those panels remain mounted.

```tsx
<AppSelectorBar
  ariaLabel="Task status"
  defaultValue="all"
  items={[
    { key: 'all', label: 'All' },
    { key: 'open', label: 'Open' },
    { key: 'done', label: 'Completed' },
  ]}
/>
```

Pass `value` and `onChange` for controlled selection. Without `value`, the
component uses `defaultValue`, or the first enabled item when no default is
provided. Removing or disabling the current item selects the first enabled item
and reports that fallback through `onChange`. Controlled mode is recommended
when selection drives application content because it keeps one explicit source
of truth.

```tsx
const [view, setView] = useState('recent')

<AppSelectorBar
  value={view}
  onChange={setView}
  items={[
    { key: 'recent', label: 'Recent', icon: <Clock /> },
    { key: 'favorites', label: 'Favorites', icon: <Heart /> },
    { key: 'history', label: 'History', icon: <History /> },
  ]}
/>
```

Use `AppSelectorPanels` when a selector controls content panels and you want an
explicit mounting policy. The default `unmount` strategy renders only the active
panel:

```tsx
const [view, setView] = useState('recent')

<AppSelectorBar
  value={view}
  onChange={setView}
  items={[
    { key: 'recent', label: 'Recent', panelId: 'recent-panel' },
    { key: 'favorites', label: 'Favorites', panelId: 'favorites-panel' },
  ]}
/>

<AppSelectorPanels value={view} mountStrategy="unmount">
  <AppSelectorPanel id="recent-panel" value="recent">
    <RecentView />
  </AppSelectorPanel>
  <AppSelectorPanel id="favorites-panel" value="favorites">
    <FavoritesView />
  </AppSelectorPanel>
</AppSelectorPanels>
```

With `mountStrategy="unmount"`, switching releases inactive components and
their local state. Use `mountStrategy="hidden"` to keep every panel mounted:

```tsx
<AppSelectorPanels value={view} mountStrategy="hidden">
  <AppSelectorPanel value="recent"><RecentView /></AppSelectorPanel>
  <AppSelectorPanel value="favorites"><FavoritesView /></AppSelectorPanel>
</AppSelectorPanels>
```

Hidden panels use the standard `hidden` attribute, so they do not participate
in layout, focus navigation, or the active accessibility tree. Their React
component instances, subscriptions, and effects still exist, so use this mode
only when preserving local state is worth the retained resources.

Panels use `motion="entrance"` by default, adding a short fade and vertical
entrance when the active panel appears. Use `motion="directional"` to derive a
subtle left or right entrance from the panel order, or `motion="none"` to turn
panel motion off:

```tsx
<AppSelectorPanels value={view} mountStrategy="hidden" motion="directional">
  <AppSelectorPanel value="recent"><RecentView /></AppSelectorPanel>
  <AppSelectorPanel value="favorites"><FavoritesView /></AppSelectorPanel>
</AppSelectorPanels>
```

Directional motion falls back to a neutral fade when there is no previous
selection or either value is missing from the current panel order. All panel
motion is disabled when the user requests reduced motion.

The bar uses radiogroup semantics. `ArrowLeft` and `ArrowRight` move through
enabled items and wrap at the ends; `Home` and `End` move to the first and last
enabled items. `Tab` enters only the selected item (or the first enabled item),
and disabled items are skipped.

Choose the component according to the scope of the interaction:

- `AppRail`: application-level primary navigation.
- `AppSelectorBar`: a few view choices within the current page.
- `AppTabView`: multiple documents or distinct content panels, especially when tab
  lifecycle matters.
- Segmented Control: a compact, filled option switch.

`AppSelectorBar` itself is not intended for main navigation, closable or
reorderable tabs, large filter sets, overflow menus, or routing.

## Document tabs

`AppTabView` provides WinUI-style document tabs without owning application
documents or host windows. It supports controlled and uncontrolled selection,
close and add requests, drag reordering, pinned and dirty states, keyboard
navigation, and explicit `unmount` or `hidden` panel lifecycles.

```tsx
<AppTabView
  items={documents.map((document) => ({
    key: document.id,
    label: document.name,
    dirty: document.modified,
    content: <Editor document={document} />,
  }))}
  value={activeDocument}
  onValueChange={setActiveDocument}
  onTabClose={requestCloseDocument}
  onTabReorder={reorderDocuments}
/>
```

## Resizable panes

`AppResizablePaneGroup` creates a host-neutral two-pane workspace. Its separator
supports pointer dragging, arrow keys, Home/End, controlled sizing, and explicit
minimum and maximum dimensions.

## Dock workspace

`AppDockWorkspace` composes left, right, and bottom tool panels around an
application-owned central surface. Each region supports panel switching,
pointer and keyboard resizing, and minimize/restore. Layout state contains
region sizes, active panel keys, and minimized keys; use `layout` and
`onLayoutChange` for application control, or provide `persistenceKey` to restore
the uncontrolled layout from versioned localStorage data.

```tsx
<AppDockWorkspace
  panels={[
    { key: 'files', title: 'Files', position: 'left', content: <FileTree /> },
    { key: 'outline', title: 'Outline', position: 'left', content: <Outline /> },
    { key: 'output', title: 'Output', position: 'bottom', content: <Output /> },
  ]}
  persistenceKey="editor-workspace"
>
  <Editor />
</AppDockWorkspace>
```

## Breadcrumb paths

`AppBreadcrumbBar` shows the current resource path and collapses earlier
ancestors into an accessible flyout when `maxVisibleItems` is exceeded. The
current location is non-interactive; applications own navigation state.

## Fluent Cards

## Button primitives

## Commands and keyboard shortcuts

`AppCommandProvider` keeps command metadata and execution in one platform-neutral
model. Toolbars, menus, command palettes, and keyboard shortcuts can consume the
same command without importing Wails, Electron, Tauri, or another host runtime.

```tsx
const commands: AppCommand[] = [{
  id: 'file.save',
  label: 'Save',
  icon: <Save />,
  shortcut: { ctrl: true, key: 's' },
  execute: () => saveDocument(),
}]

<AppCommandProvider commands={commands}>
  <Workspace />
</AppCommandProvider>
```

Use `useAppCommand` to read one command and `useAppCommands` to execute commands
from a named surface. Disabled and hidden commands do not execute. Shortcuts are
ignored while users edit text by default; set `allowInEditable` only for a
command that intentionally overrides native editing behavior. Nested providers
inherit parent commands and may override them by id.

Toolbar actions, menu-flyout items, menu-bar items, context-menu items, and the
primary Split Button action can reference the same command by id:

```tsx
<AppToolbar actions={[{ commandId: 'file.save' }]} />
<AppMenuFlyout
  items={[
    { commandId: 'file.save', key: 'save' },
    {
      type: 'submenu',
      key: 'export',
      label: 'Export',
      items: [{ commandId: 'file.exportPdf', key: 'pdf' }],
    },
  ]}
>
  <AppButton>File</AppButton>
</AppMenuFlyout>
```

Async commands are disabled while pending and expose their last error through
`useAppCommandState`. `getShortcutConflicts` supports shortcut editors, and
`AppShortcutRecorder` uses it automatically when given `commandId`. Command
Palette search includes command ids, descriptions, groups, and keywords; omit
its `commands` prop to consume the nearest provider.

## Menu bar

`AppMenuBar` provides a traditional File/Edit/View command surface. Entries may
carry their own presentation or reference an `AppCommand`; selection remains in
React and does not register a host-native menu. Top-level menus support access
keys and horizontal keyboard focus, while flyouts support standard menu keys.

## Command palette

`AppCommandPalette` filters a supplied platform-neutral command collection,
supports arrow-key selection and Enter execution, and reports its open state to
the application. Its transient layout and dismissal behavior are provided by
`AppSpotlightSurface`; it does not discover or invoke host APIs itself.

## AI, conversation, and quick-ask surfaces

The AI components are independent of any visual surface. Compose them inside a
full chat page, a document context panel, or a transient shortcut surface
according to the host workflow.

### AI building blocks

`AppAiComposer`, `AppAiMarkdown`, `AppAiRunIndicator`, `AppAiMessageActions`,
`AppPromptSuggestions`, `AppToolActivity`, `AppToolCallCard`,
`AppToolCallGroup`, and `AppChangeReviewCard` are host-controlled AI building
blocks. They can be placed in any page or conversation and do not depend on
`AppQuickAsk`.

### Migrating from 0.20.4 AI APIs

The AI lifecycle API is intentionally breaking and has no compatibility
aliases. Replace the old request-oriented names and ambiguous statuses as
follows:

| 0.20.4 | Current API |
| --- | --- |
| `AppAiActivity` | `AppAiRunIndicator` for the current run, or `AppToolActivity` / `AppToolCallGroup` for tool work |
| `AppToolApprovalCard` | `AppToolCallCard` |
| `AppAiRequestStatus` | `AppAiRunStatus` |
| Composer or Quick Ask `status` | `runStatus` |
| Request `submitting` / `streaming` | Run `thinking` / `responding` |
| Tool `pending` / `denied` | Tool `awaiting-approval` / `rejected`; after approval, move to `running` |
| Change review `pending` | Change review `awaiting-review` |

Run state now describes one host-owned AI run. Tool calls and change reviews
keep their own lifecycle state in the conversation, so they are not folded into
the composer's behavior.

### Conversation building blocks

`AppConversationMessage` renders one user, AI, tool, or system message with
optional avatar, header, timestamp, footer, and actions. The component owns the
timestamp placement and `<time>` semantics; the host supplies the formatted
label and optional machine-readable `timestampDateTime`, so locale, time zone,
and relative-time policy stay in application control.

`AppConversationThread` renders a host-owned list of those messages.
`AppConversationViewport` wraps that content with follow-output,
pause-while-reading, jump-to-latest, and load-earlier behavior. None of these
components knows where the conversation is displayed.

```tsx
<AppConversationViewport hasMore={hasMore} onLoadOlder={loadEarlier}>
  <AppConversationThread messages={messages} />
</AppConversationViewport>
```

Use `AppAiMessageActions` in the message `actions` slot for common controlled
copy, retry, edit, and feedback requests. It renders only the callbacks the host
provides and does not mutate messages or access the clipboard itself:

```tsx
<AppConversationMessage
  role="assistant"
  timestamp="10:32"
  timestampDateTime="2026-08-13T10:32:00+08:00"
  metaVisibility="hover"
  actions={
    <AppAiMessageActions
      feedback={feedback}
      onCopy={() => copyMessage(message.id)}
      onRetry={() => retryMessage(message.id)}
      onFeedbackChange={setFeedback}
    />
  }
>
  {content}
</AppConversationMessage>
```

Conversation metadata visibility defaults to `always`. Set
`metaVisibility="hover"` to reduce visual noise while keeping actions and
timestamps in sync; they also appear while the message is focused and remain
visible on touch or other devices without hover support. Assistant messages
place the time after actions, while user messages place it before them.
`AppAiMessageActions` still supports its own `visibility` prop when used
outside a conversation message.

Use `AppConversationThread` for the current session transcript. Place
`AppToolCallCard` entries in the thread when a tool needs explicit user
approval; the host remains responsible for storing messages and resuming or
rejecting the pending tool call.

Tool message content is capped at 760px by the conversation message layout on
wide screens, while approval and change-review cards fill that content area.
This keeps tool interactions readable without requiring per-card width styles.

### Quick ask

`AppSpotlightSurface` is a top-centered transient dialog primitive with focus
management, focus restoration, nested overlay coordination, and configurable
Escape, outside-click, and window-blur dismissal. Use it for shortcut-first
surfaces that are not anchored to a visible trigger.

`AppQuickAsk` builds an AI prompt and response surface on that primitive. It
composes `AppAiComposer` for input, while the application owns request state,
streamed answer content, cancellation, and any native global-shortcut or window
integration. Hiding the surface therefore does not imply cancelling the request.

Use `AppAiComposer` directly inside a normal chat page when the page owns the
transcript and request state. Its default `surface` appearance provides a
self-contained two-level composer; use `header`, `toolbarStart`, and
`toolbarEnd` to add host-owned context, attachment, tool-mode, model, or voice
controls:

```tsx
<AppAiComposer
  appearance="surface"
  header={attachedFiles}
  onSubmit={sendPrompt}
  onValueChange={setDraft}
  runStatus={runStatus}
  toolbarStart={attachmentActions}
  toolbarEnd={modelAndVoiceActions}
  value={draft}
/>
```

`runStatus` is behavioral rather than visual inside the composer: it prevents
duplicate submission while the current response is being generated and
switches Send to Stop when `onCancel` is available. Tool execution, approval,
and change review belong to the response or conversation area; they do not
silently block or replace the composer's Send action. If a host needs to make
the whole composer unavailable, pass `disabled` with an explicit host-owned
reason elsewhere in the UI.

Use `appearance="embedded"` when the parent already owns the border, elevation,
and surrounding surface. `AppQuickAsk` uses this mode internally so its input
stays compact and does not render a second card inside the spotlight surface.

Use `AppPromptSuggestions` for controlled empty-state prompts. It only renders
the suggestions and reports the selected item; the host decides whether to put
the item's `prompt` into the draft or submit it immediately. The layout uses
responsive columns by default; pass `columns={1}`, `columns={2}`, `columns={3}`,
or `columns={4}` when the host needs a fixed number of columns:

```tsx
<AppPromptSuggestions
  columns={2}
  items={[
    {
      id: 'summarize',
      label: 'Summarize this page',
      description: 'Get the key points in a few bullets.',
      prompt: 'Summarize this page',
    },
  ]}
  onSelect={(suggestion) => setDraft(suggestion.prompt)}
/>
```

Use `AppAiMarkdown` for assistant-authored content. It renders CommonMark plus
GFM tables, task lists, links, and fenced code blocks with the same theme as the
conversation components. Raw HTML is skipped by default, external HTTP links
open in a new tab, and fenced code blocks include asynchronous Shiki syntax
highlighting plus an accessible copy action. Common languages are loaded on
demand and unsupported language labels fall back to plain text. Supported labels
include Bash, C/C++, C#, CSS, Dart, Dockerfile, Go, GraphQL, HTML, Java,
JavaScript/JSX, JSON/JSONC, Kotlin, Lua, Markdown, PHP, PowerShell, Python,
Ruby, Rust, SCSS, SQL, Swift, TOML, TypeScript/TSX, Vue, XML, YAML, and Zsh;
common aliases such as `js`, `ts`, `py`, `rs`, `kt`, `ps1`, and `gql` are also
accepted.
The message layout stays independent from Markdown rendering, so tool cards and
other React content can still be passed directly to `AppConversationMessage`:

```tsx
<AppConversationMessage role="assistant">
  <AppAiMarkdown content={answer} />
</AppConversationMessage>
```

Pass `components` to replace selected Markdown elements, `copyCode={false}` to
hide code-copy actions, `highlightCode={false}` to use plain code blocks, or
`onCopyCode` when the host wants to provide its own clipboard integration.

Use `AppAiRunIndicator` to show the current run state without turning the
conversation into a progress dashboard. `AppAiRunStatus` describes one run,
not the conversation or an individual message. The indicator only renders that
compact feedback:

```tsx
<AppAiRunIndicator
  appearance="inline"
  status={run.status}
  detail={run.detail}
  action={
    run.status === 'awaiting-review' ? (
      <AppButton onClick={openReview}>Review</AppButton>
    ) : undefined
  }
/>
```

`AppAiComposer` accepts the same value through `runStatus`, but only response
generation states (`thinking`, `responding`, and `searching`) control its Send
and Stop actions. Keep the lifecycle of each tool call in `AppToolCallCard` and
each proposed change in `AppChangeReviewCard`. In a workflow, keep one
host-owned phase and derive these component statuses from it instead of
synchronizing several independent state variables. `completed` means the
current run is finished, not that the conversation has been closed.
Conversation messages remain historical content and do not carry this
transient run state.

Use `AppChangeReviewCard` after a tool has prepared concrete file or code
changes. Keep the final write operation in the host and let the card handle
review details, Diff visibility, and the apply/reject decision:

```tsx
<AppChangeReviewCard
  files={files}
  status={review.status}
  onApply={() => applyChanges(review.id)}
  onReject={() => rejectChanges(review.id)}
/>
```

```tsx
<AppQuickAsk
  answer={<AppConversationThread messages={messages} />}
  onCancel={cancelRequest}
  onOpenChange={setOpen}
  onSubmit={sendPrompt}
  onValueChange={setDraft}
  open={open}
  runStatus={runStatus}
  value={draft}
/>
```

A tool call is an ordinary controlled thread entry, so hiding and reopening
the surface does not silently approve or reject an awaiting call:

```tsx
<AppToolCallCard
  title="Save meeting summary"
  description="This writes one new file."
  details="Documents/meeting-summary.md"
  status={toolCall.status}
  statusLabel={
    toolCall.status === 'running' ? 'Saving meeting summary…' : undefined
  }
  onApprove={() => approveToolCall(toolCall.id)}
  onReject={() => rejectToolCall(toolCall.id)}
  onCancel={() => cancelToolCall(toolCall.id)}
/>
```

`awaiting-approval` uses a warning badge and explicit actions. `running` uses
the shared small `AppProgressRing` with plain, action-specific text rather than
combining a spinner and badge. The ring is 14px with a 2px stroke and inherits
the library's 0.85s linear motion plus its static reduced-motion fallback.
`completed`, `rejected`, and `canceled` are quiet historical states; their
details are collapsed by default and can be controlled with `expanded`,
`defaultExpanded`, and `onExpandedChange`. `rejected` means permission was
denied before execution, while `canceled` means a started operation was stopped.

Use `AppToolActivity` for a lightweight event that does not need approval or a
full details card. Its status type intentionally excludes approval and
rejection; those decisions need an `AppToolCallCard` with explicit actions. Put
the action in the title so the spinner communicates specific work instead of
repeating a generic “using a tool” label:

```tsx
<AppToolActivity
  title="Saving meeting summary…"
  description="Documents/meeting-summary.md"
  status="running"
  onCancel={() => cancelToolCall(toolCall.id)}
/>
```

Use `AppToolCallGroup` for parallel activity. It derives aggregate progress
from `items`, renders one animated spinner in the group header, and uses static
status icons for child rows so several simultaneous tools do not create a field
of competing animations. Mixed failures remain visible in the aggregate label,
and approval decisions still belong in individual `AppToolCallCard` entries.

```tsx
<AppToolCallGroup
  items={[
    { id: 'read', title: 'Read README', status: 'completed' },
    { id: 'search', title: 'Search notes', status: 'running' },
    { id: 'draft', title: 'Prepare summary', status: 'running' },
  ]}
  onCancel={(item) => cancelToolCall(item.id)}
/>
```

Enter submits, Shift+Enter inserts a line break, and IME composition is
preserved. Register an `AppCommand` to open the component while the application
is focused; register the equivalent shortcut in Electron, Tauri, Wails, or the
host runtime when it must work system-wide.

The response viewport follows new output while the user remains within 48px of
the bottom. Scrolling up pauses following, returning to the bottom resumes it,
and submitting a new prompt or reopening the surface returns to the latest
message. Set `followOutput={false}` when the host needs full scroll control.

`AppButton` provides standard, primary, subtle, and danger desktop commands in compact or standard sizes. Standard controls are 32px high; compact controls are 28px high. It supports leading or trailing icons, stable loading states, native button attributes, and ref forwarding. Use `AppIconButton` for icon-only commands and always supply `ariaLabel` or `aria-label`; compose tooltips with `AppTooltip`.

```tsx
<AppButton appearance="primary" icon={<Save />} loading={saving}>Save</AppButton>
<AppIconButton ariaLabel="More actions" appearance="subtle" icon={<MoreHorizontal />} />
```

## Compact control groups

`AppCompactGroup` visually joins adjacent controls by collapsing shared borders
and applying outer corner radii. It is deliberately stateless: buttons retain
independent actions, and inputs retain their own values, events, refs, and form
behavior. Use `AppToggleButtonGroup` for persistent button selection and
`AppSegmentedControl` for mutually exclusive modes instead. Direct children
must accept and forward `className`.

`AppControlAddon` provides non-interactive leading, trailing, or intermediate
content such as units and short labels. Match its `size` to compact child
controls when necessary; `AppCompactGroup` does not infer or propagate a size
to its children, so pass `size="compact"` to each child explicitly.

```tsx
<AppCompactGroup>
  <AppControlAddon>Last</AppControlAddon>
  <AppNumberBox min={1} value={count} onValueChange={setCount} />
  <AppControlAddon>times</AppControlAddon>
</AppCompactGroup>

<AppCompactGroup aria-label="History actions">
  <AppButton>Back</AppButton>
  <AppButton>Forward</AppButton>
  <AppButton>Refresh</AppButton>
</AppCompactGroup>
```

## Fields and empty states

`AppField` supplies label, description or error messaging, required state, and vertical or settings-friendly horizontal layout without controlling its child input. `AppEmptyState` presents empty content at inline, content, or fill layouts, with optional visual, title, description, and actions. The legacy `icon`, `action`, and `appearance` props remain supported.

```tsx
<AppField id="student-name" label="Student name" description="Used in feedback reports" required error={error}>
  <AppTextBox />
</AppField>
<AppEmptyState title="No students yet" description="Add a student to begin." action={<AppButton>Add student</AppButton>} />

<AppEmptyState
  layout="fill"
  visual="default"
  title="No matching students"
  description="Try changing or clearing the current filters."
/>

<AppEmptyState layout="inline" size="small" visual="none" description="No matching results" />
```

RDS inputs consume field associations automatically. For a native or third-party control, provide matching identifiers manually:

```tsx
<AppField htmlFor="external-name" messageId="external-name-help" label="Name" description="Shown in reports">
  <input id="external-name" aria-describedby="external-name-help" />
</AppField>
```

## Form state, validation, and dynamic fields

Use `useAppForm` when a form needs shared nested values, validation, dirty and
touched metadata, submission state, or dynamic lists. `AppForm` supplies the
native form boundary and layout; `AppFormField` connects an individual control;
`AppFormSection`, `AppFormList`, and `AppFormErrorSummary` provide grouping,
repeatable rows, and focusable error feedback.

```tsx
type ProfileForm = {
  email: string
  contacts: Array<{ value: string }>
}

const form = useAppForm<ProfileForm>({
  defaultValues: {
    email: '',
    contacts: [{ value: '' }],
  },
  onSubmit: async ({ values, dirtyValues, signal }) => {
    await saveProfile({ values, dirtyValues, signal })
  },
  onSubmitError: (error, { form }) => {
    if (isEmailConflict(error)) {
      form.setErrors({ email: 'This email is already registered' })
    }
  },
})

<AppForm form={form} layout="grid" columns={{ base: 1, md: 2 }}>
  <AppFormErrorSummary form={form} />
  <AppFormField<ProfileForm, string>
    label="Email"
    name="email"
    required
    validators={{
      onChange: ({ value }) => isEmail(value) ? undefined : 'Enter a valid email',
      onBlur: async ({ value, signal }) =>
        await checkEmailAvailability(value, { signal }),
    }}
  >
    {({ value, setValue, onBlur }) => (
      <AppTextBox
        onBlur={onBlur}
        onChange={(event) => setValue(event.currentTarget.value)}
        value={value}
      />
    )}
  </AppFormField>

  <AppFormList<{ value: string }> name="contacts">
    {({ append, fields, remove }) => (
      <AppFormSection title="Contacts">
        {fields.map((field) => (
          <div key={field.key}>
            <AppFormField<ProfileForm, string>
              label={`Contact ${field.index + 1}`}
              name={['contacts', field.name, 'value']}
            >
              {({ value, setValue }) => (
                <AppTextBox
                  onChange={(event) => setValue(event.currentTarget.value)}
                  value={value}
                />
              )}
            </AppFormField>
            <AppButton type="button" onClick={() => remove(field.index)}>
              Remove
            </AppButton>
          </div>
        ))}
        <AppButton type="button" onClick={() => append({ value: '' })}>
          Add contact
        </AppButton>
      </AppFormSection>
    )}
  </AppFormList>

  <AppButton appearance="primary" type="submit">Save</AppButton>
</AppForm>
```

Names accept dot paths such as `contacts.0.value` or segment arrays such as
`['contacts', 0, 'value']`. An array is always one field path; to target several
fields, pass separate arguments to `form.validate('email', 'name')` or
`form.clearErrors('email', 'name')`. Calling either method without names targets
all registered fields or all errors respectively.

Field and form validators may run on change, blur, or submit. Async validators
receive an `AbortSignal`; changing, resetting, removing, or reordering affected
values invalidates stale validation work. `AppFormList` keeps stable render keys
and moves registered fields, errors, touched, dirty, and validating metadata
with each item. Field values are preserved when a conditional field unmounts by
default; set `preserve={false}` when unmounting should remove its value and
metadata. Use `useAppFormSelector` for reactive host-owned status UI,
`form.state` or `getSnapshot()` for imperative inspection, and
`getDirtyValues()` for partial update payloads.

## Progress and status

Use `AppProgressRing` for indeterminate work, `AppProgressBar` for determinate or inline indeterminate progress, and `AppStatusBadge` for one of the fixed semantic statuses. Built-in progress and status labels follow the `AppShell` locale. All progress controls expose native ARIA roles and static reduced-motion fallbacks.

```tsx
<AppProgressBar value={68} label="Importing students" showValue />
<AppStatusBadge status="success">Complete</AppStatusBadge>
```

## Background task center

`AppTaskCenter` renders application-owned task snapshots and emits cancel,
retry, and dismiss requests. `AppTaskIndicator` provides a compact active-task
count for a status bar or toolbar. Neither component subscribes to a backend,
so Wails events, Electron IPC, Tauri events, or another transport stay outside
the component library.

## Localization

`AppShell` is the single public localization entry point. The component library
includes fixed Simplified Chinese and US English messages and does not require
an external i18n dependency.

```tsx
import { AppShell, type AppLocale } from 'react-desktop-shell'

const [locale, setLocale] = useState<AppLocale>('system')

<AppShell locale={locale}>
  <App />
</AppShell>
```

Use `locale="zh-CN"` or `locale="en-US"` to select a language explicitly.
The default, `locale="system"`, maps every Chinese system language, including
Traditional Chinese language tags, to the built-in Simplified Chinese locale;
all other system languages use US English. Changing `locale` at runtime updates
regular content and shell-managed overlays, dialogs, menus, and toasts.

Built-in labels, placeholders, date formatting, weekday order, and time display
are intentionally controlled only by `AppShell`. Component-level localization
props are not supported. Applications should continue to localize their own
content, such as field labels, table column names, empty states, and custom
actions.

When migrating from an earlier release, remove Date/Time Picker props such as
`locale`, `localeText`, `placeholder`, `startPlaceholder`, `endPlaceholder`,
`formatValue`, `firstDayOfWeek`, and `hourCycle`. Also remove the former
`AppShell` `contextMenuLocale`, `messageBoxLocale`, and `toastLocale` props and
DataTable control or pagination locale overrides.

## Text inputs

`AppTextBox` wraps native input behavior with optional icons, clear and loading affordances. Their built-in accessible labels follow the nearest `AppProvider` or `AppShell` locale. `AppTextArea` supports character counts, full-width layout, and dependency-free automatic height within row limits, including padding and borders. Its native `style` and other textarea attributes apply to the inner control, while `className` and `fullWidth` configure the component root. Both forward refs and compose with `AppField`.

`AppSearchBox` keeps `onValueChange` immediate for controlled input state while
deferring debounced `onSearch` calls until IME composition finishes. Enter and
Escape do not submit or clear while the user is choosing a composed character.
Use `onSearch` rather than `onValueChange` for filtering that should wait until
composition completes.

```tsx
<AppTextBox value={name} onChange={(event) => setName(event.target.value)} clearable />
<AppTextArea autoResize minRows={2} maxRows={8} showCount maxLength={500} />
<AppTextArea fullWidth placeholder="Notes" />
<AppSearchBox debounceMs={250} onSearch={setFilter} onValueChange={setQuery} value={query} />
```

## Selection controls

`AppCheckBox` uses a native checkbox and supports controlled, uncontrolled, and indeterminate states. While `indeterminate` remains true, the native property and `aria-checked="mixed"` are restored after every interaction; `onCheckedChange` reports the browser's resulting boolean checked value, and the parent decides when to clear `indeterminate`. `AppCheckBoxGroup` manages a string array across labelled horizontal or vertical options. `AppRadioGroup` provides labelled horizontal or vertical single-choice fields, while `AppSegmentedControl` presents a few short choices in a compact filled surface and preserves string or numeric values in its callback. `AppToggleSwitch` exposes switch semantics, immediate state changes, label placement, and compact sizing.

```tsx
<AppCheckBox checked={selected} onCheckedChange={setSelected} label="Include suggestions" />
<AppRadioGroup defaultValue="comfortable" label="Density" options={densityOptions} />
<AppSegmentedControl ariaLabel="Layout" defaultValue="list" options={layoutOptions} />
<AppCheckBoxGroup name="topics" options={topicOptions} value={topics} onValueChange={setTopics} />
<AppToggleSwitch defaultChecked label="Automatic updates" />
```

## Date picker

`AppDatePicker` selects a calendar date represented by `AppDateValue`, which
contains only `year`, `month`, and `day` and therefore has no time or time zone.
The component supports controlled or uncontrolled values and open state,
minimum and maximum dates, unavailable-date callbacks, `AppField`, clear
actions, and dialog-local overlays.
`minValue` and `maxValue` also constrain calendar month navigation.

Click the month in the calendar header to choose a month directly, or click
the year to browse and select a year, then choose its month. Close the chooser
or press Escape to return to the days. Browsing changes
the displayed month. Select a day to change the date value. The same navigation
is available in `AppCalendar` and `AppDateRangePicker`.

```tsx
const [date, setDate] = useState<AppDateValue | null>(null)

<AppDatePicker
  allowClear
  name="courseDate"
  onValueChange={setDate}
  value={date}
/>
```

When `name` is supplied, a hidden input submits `YYYY-MM-DD`. The visible
formatted value remains locale-aware. `readOnly` allows opening the calendar
for inspection but prevents selection and clearing; `disabled` prevents all
interaction.

Set `pickerMode="wheel"` for scrollable date columns. Use the wheel, touch, or
the arrow keys to navigate. To jump to a year, click the selected year or press
Enter or F2 in the year column, then type the year and press Enter.
Changes are applied only on confirmation. Dismissing the popup discards them.

Use `precision="month-day"` for yearless values such as annual birthdays. It
uses the wheel and accepts `AppMonthDayValue` (`{ month, day }`) in the value,
bounds, and availability callback. Bounds follow January-to-December order.
February 29 is selectable. With `name`, the hidden input submits `--MM-DD`.

```tsx
<AppDatePicker pickerMode="wheel" defaultValue={{ year: 2026, month: 7, day: 16 }} />
<AppDatePicker precision="month-day" name="birthday" defaultValue={{ month: 2, day: 29 }} />
```

## Date range picker

`AppDateRangePicker` uses a complete `AppDateRangeValue` for committed state.
By default, selections inside the calendar remain pending until Apply is
pressed. Set `commitMode="auto"` to commit and close as soon as a complete,
valid range is selected. In either mode, dismissing an incomplete selection
with Escape or an outside pointer does not call `onValueChange`. Range lengths
include both endpoints. Its default minimum width adapts to its container and
can be customized with `--rds-date-range-picker-min-width`.

```tsx
const [range, setRange] =
  useState<AppDateRangeValue | null>(null)

<AppDateRangePicker
  endName="endDate"
  commitMode="auto"
  onValueChange={setRange}
  startName="startDate"
  value={range}
  visibleMonths="responsive"
/>
```

Use `minDuration` and `maxDuration` to validate inclusive natural-day lengths.
The start and end dates must be selectable; unavailable dates may still occur
inside the range. `minValue` and `maxValue` constrain both selectable dates
and calendar month navigation. Separate `startName` and `endName` hidden
inputs submit ISO calendar dates.

### `Date` and `AppDateValue`

`AppDateValue` represents a calendar date without a time or time zone. Use
`parseAppDateISO` and `formatAppDateISO` for strict `YYYY-MM-DD` interchange.
Do not pass an ISO date-only string directly to `new Date(value)`, because that
syntax is parsed as UTC and can display a different local day. When a native
`Date` is required, construct it from local fields:

```ts
new Date(value.year, value.month - 1, value.day)
```

## Time picker

`AppTimePicker` uses `AppTimeValue`, a local wall-clock time containing only
`hour` and `minute`. It has no date or time zone. Changes in the panel remain
pending until Apply is pressed; Cancel, Escape, and outside pointer dismissal
discard pending changes.

```tsx
const [time, setTime] =
  useState<AppTimeValue | null>({
    hour: 18,
    minute: 30,
  })

<AppTimePicker
  allowClear
  minuteStep={5}
  onValueChange={setTime}
  value={time}
/>
```

Use `minValue` and `maxValue` to constrain selectable combinations and
the resolved `AppShell` locale controls the display: Simplified Chinese uses a
24-hour clock and US English uses a 12-hour clock. Hidden form inputs always
submit strict `HH:mm` values regardless of display format.

## Time range picker

`AppTimeRangePicker` represents a range within one calendar day. The end must
be later than the start; equal, reversed, overnight, and cross-midnight ranges
are invalid and are never automatically reordered.

```tsx
const [range, setRange] =
  useState<AppTimeRangeValue | null>({
    start: { hour: 9, minute: 0 },
    end: { hour: 10, minute: 30 },
  })

<AppTimeRangePicker
  endName="endTime"
  minuteStep={5}
  onValueChange={setRange}
  startName="startTime"
  value={range}
/>
```

The start and end editors share one compact time panel. Apply commits the
pending range; Cancel, Escape, and outside pointer dismissal do not submit.
`minDuration` and `maxDuration` are measured in minutes. Separate hidden inputs
submit the start and end as `HH:mm`.

## Number and select controls

`AppNumberBox` separates temporary editing text from its committed value. Blur and Enter commit valid input, Escape restores the committed value, and buttons or Arrow keys apply normalized steps. Pointer step buttons keep the input focused and apply pending valid text as a single final update. In controlled mode, rejected parent updates restore the current prop value. `AppSelect` visually wraps a native single-value select. Selected values are strings, matching native form behavior, while `null` explicitly represents no selection and `undefined` leaves the component uncontrolled. `placeholder` labels the empty state, `defaultValue` only initializes uncontrolled state, and `clearable` lets non-required selections return to `null`. Convert domain numbers at the application boundary.

```tsx
<AppNumberBox value={duration} min={1} max={180} step={5} onValueChange={setDuration} />
<AppSelect options={courses} value={course} onValueChange={setCourse} />
<AppSelect clearable options={courses} placeholder="Choose a course" />
```

## Combo box

`AppComboBox` combines editable filtering with strict option selection. Typing
only filters the option list; choosing an option commits its `value`, while the
input displays its text `label`. Unsupported text is restored on blur or
Escape. It supports controlled and uncontrolled values, keyboard navigation,
clearing, and `AppField` associations.

```tsx
<AppComboBox
  clearable
  options={courseTypes}
  value={courseType}
  onValueChange={setCourseType}
/>
```

Use `AppAutoComplete` instead when arbitrary text is a valid committed value
and options are suggestions rather than the complete set of allowed values.
Non-text option labels fall back to the option `value` inside the input.

## List view

`AppListView` and `AppListViewItem` form a desktop information list with mutually exclusive static, selection, and invoke modes. Static mode uses list/listitem semantics. Selection mode keeps each row as a listitem and uses a native radio or checkbox in the main label, so trailing actions remain separate controls; a disabled item disables its selection control and marks its trailing region inert. Invoke mode keeps each `role="button"` main action and its trailing controls as siblings inside a listitem, with Arrow/Home/End navigation and Enter/Space activation. Multiple selection supports Shift ranges. Keyboard typeahead is enabled by default; provide `textValue` when an item title is not plain text.

```tsx
<AppListView ariaLabel="Students" selectionMode="multiple" value={selected} onValueChange={setSelected}>
  <AppListViewItem value="ada" title="Ada" description="Grade 5 · Python" />
</AppListView>
```

For long, fixed-height lists, pass `virtualization` or configure
`{ itemHeight, overscan, viewportHeight }`. Virtualization only changes how
many rows are mounted; selection and keyboard navigation continue to address
the entire collection.

## Tree view

`AppTreeView` presents platform-neutral hierarchical resources with single or
multiple selection, controlled expansion, Shift-range selection, keyboard
navigation and typeahead, lazy child-load requests, invocation, and drag/drop
requests. A drop reports `before`, `inside`, or `after` so applications can
perform an exact reorder. Applications retain ownership of the tree data and
perform file-system or backend operations themselves. Large expanded trees can
enable fixed-height `virtualization`; use `textValue` for non-text labels.

```tsx
<AppTreeView
  items={projectNodes}
  expandedKeys={expanded}
  onExpandedKeysChange={setExpanded}
  onLoadChildren={loadDirectory}
  onItemDrop={moveResource}
/>
```

## Status bar

`AppStatusBar` and `AppStatusBarItem` create a compact persistent footer for
connection state, selection counts, cursor position, encoding, zoom, and other
workspace context. Items are static by default and become buttons only when
`interactive` is set.

## Property grid

`AppPropertyGrid` arranges application-owned editors in dense, collapsible
property groups. It supports modified indicators, reset requests, read-only
metadata, descriptions, and keyboard adjustment of the property-name column.

## Expander

`AppExpander` reveals low-frequency settings or details with controlled or uncontrolled state. Its header uses a linked `aria-expanded` button, while optional header actions remain independent. Collapsed content becomes inert during closing and is hidden after the transition, preventing controls from leaking into the Tab order; reduced-motion users switch immediately.

```tsx
<AppExpander title="Advanced settings" description="Usually no changes are needed.">
  <AdvancedSettings />
</AppExpander>
```

`AppExpanderGroup` joins adjacent expanders into one continuous surface. It
keeps each item independent by default. Set `expansionMode="single"` for
accordion behavior or `"multiple"` for group-owned multi-expansion state.
Coordinated items use `value`; the group supports controlled and uncontrolled
values and Arrow Up, Arrow Down, Home, and End navigation.

```tsx
<AppExpanderGroup
  collapsible={false}
  defaultValue="general"
  expansionMode="single"
>
  <AppExpander title="General" value="general">
    <GeneralSettings />
  </AppExpander>
  <AppExpander title="Advanced" value="advanced">
    <AdvancedSettings />
  </AppExpander>
</AppExpanderGroup>
```

## Popover

`AppPopover` renders lightweight, non-modal supporting content in the overlay portal. It is suitable for auxiliary information, compact form editing, and other interactions that should leave the rest of the page available. It does not lock focus, make the page inert, or prevent background interaction. It supports controlled or uncontrolled state, anchored placement with collision handling, outside/Escape dismissal, Escape focus restoration, optional initial focus, and trigger-width matching. Pass `ariaLabel` when the content should be exposed as a named region. The trigger must be a ref-capable DOM element or `forwardRef` component, not a Fragment.

```tsx
<AppPopover trigger={<AppButton>View details</AppButton>} placement="bottom-start">
  <AppTextBox placeholder="Optional note" />
</AppPopover>
```

Do not assemble confirmation behavior manually inside `AppPopover`.
`AppConfirmPopover` reuses the same anchored overlay infrastructure for a
small, local decision. It focuses Cancel first, treats Escape, outside
dismissal, and trigger dismissal as cancellation, restores trigger focus, and
keeps the surface open with a loading state while an asynchronous confirmation
is pending. A rejected confirmation remains open and is reported through
`onConfirmError`.

```tsx
<AppConfirmPopover
  title="Delete this item?"
  description="This removes it from the current list."
  confirmText="Delete"
  confirmAppearance="danger"
  onConfirm={deleteItem}
  onConfirmError={reportError}
  trigger={<AppButton appearance="danger">Delete</AppButton>}
/>
```

Use `AppConfirmPopover` only for a single nearby action. Use
`useAppMessageBox().confirm()` or `AppDialog` for global, highly destructive, or
multi-step decisions. Use `AppMenuFlyout` for menus and commands,
`AppTeachingTip` for guidance, and `AppTooltip` for hints.

`AppCard` is a low-contrast Fluent content surface for desktop tools, settings,
status summaries, recent projects, and utility entry points. It is not a fixed
web-dashboard panel: cards have no strong shadow or title divider by default,
and ordinary cards are static `div` elements without hover or button semantics.

Compose a card from four focused components:

- `AppCard` provides one surface, border, radius, spacing, and optional
  interaction states.
- `AppCardHeader` arranges leading media, title, description, and a trailing
  action. It does not provide a surface or divider.
- `AppCardFooter` arranges supporting information and actions. It is transparent
  and undivided by default.
- `AppCardGroup` merges adjacent `AppCard` borders and corner radii without
  managing selection or other business state.

```tsx
<AppCard>
  <AppCardHeader
    icon={<DatabaseBackup />}
    title="Data backup"
    description="Protect local application data"
    action={<button aria-label="More options">...</button>}
  />
  <div>Last backup: today at 10:30</div>
  <AppCardFooter
    start={<span>24.6 MB</span>}
    end={<button>Back up now</button>}
  />
</AppCard>
```

### Appearance and spacing

`appearance="filled"` is the default and uses the raised content-surface token
with a subtle border. `outlined` keeps the background transparent and relies on
its border. `subtle` starts with a transparent background and border, revealing
a light surface only when interactive. Padding can be `none`, `compact`, or
`regular`; orientation can be `vertical` or `horizontal`.

Horizontal orientation lays out the card's direct children in a row. Keep the
standard Header/content/Footer composition vertical; horizontal mode is intended
for compact custom tool rows where the icon, text, and action are direct children.

### Interaction and selection

Providing `onClick` makes a card interactive by default. Interactive cards use
`role="button"`, enter the Tab order, and activate with Enter or Space. Set
`interactive={false}` to retain a mouse handler without automatic button
semantics or interaction styling. Explicit `interactive={true}` opts into visual,
focus, and button semantics even without an `onClick`; applications should only
do this when they will supply a meaningful activation behavior.

`disabled` blocks mouse and keyboard activation and removes an interactive card
from the Tab order. `selected` is controlled visual state only. Interactive
selected cards expose `aria-pressed`; static selected cards do not acquire a
button, radio, or checkbox role. Buttons, links, inputs, and other interactive
descendants work normally without activating the parent card.

### Footer and groups

When neither `start` nor `end` is supplied, `AppCardFooter` renders `children` as
complete custom content. Once either side is supplied, it uses a three-region
layout: `start`, optional middle `children`, and `end`. The start and middle can
shrink; the end action region does not. `divided` adds a single semantic top
border and should be reserved for content that needs an explicit boundary.

```tsx
<AppCardGroup>
  <AppCard orientation="horizontal">Theme <strong>System</strong></AppCard>
  <AppCard orientation="horizontal">Accent <strong>Blue</strong></AppCard>
  <AppCard orientation="horizontal">Animations <strong>On</strong></AppCard>
</AppCardGroup>
```

`AppCardGroup` defaults to a vertical continuous group with dividers. Horizontal
groups merge left and right corners instead. Non-Card children are rendered but
only direct `AppCard` children receive the complete border-merging treatment.

Cards primarily express Fluent surface hierarchy. Avoid putting every page
element in a card, wrapping every ordinary list row in a separate floating card,
or treating a card as a fixed title-bar container. Use `AppCardGroup` for
continuous setting or property rows. Existing Settings components share the
same card surface and radius tokens but remain purpose-built controls with their
own public API and structure.

## AppScrollArea

`AppScrollArea` keeps a native scrolling viewport for the browser's mouse-wheel,
trackpad, touch, keyboard, inertia, and programmatic scrolling behavior, then
draws a WinUI-style scrollbar overlay above it. The compact indicator is 2px
wide and morphs to a 6px traditional thumb with arrow buttons when hovered.
Thumb position, dragging, track paging, and overflow changes are synchronized
with the native viewport; application scroll state remains native.

The component does not assign its own width or height. Its parent or the
supplied style must create a constrained scrolling region:

```tsx
<AppScrollArea style={{ height: 320 }}>
  <LongSettingsList />
</AppScrollArea>
```

When the scroll area is a flex child that should consume the remaining height,
use `fill` and constrain the parent:

```tsx
<div style={{ display: 'flex', flexDirection: 'column', height: 320, minHeight: 0 }}>
  <Toolbar />
  <AppScrollArea fill>
    <LongSettingsList />
  </AppScrollArea>
</div>
```

`orientation` controls viewport overflow and which overlay axes are available:

- `vertical` is the default: vertical overflow is automatic and horizontal
  overflow is hidden.
- `horizontal` enables horizontal overflow and hides vertical overflow.
- `both` enables native overflow in both directions.

`scrollbar` controls scrollbar visibility policy:

- `auto` shows each custom axis only when its content overflows and is the
  default.
- `always` keeps the enabled custom axis visible, including its disabled state
  when that direction does not currently overflow.
- `hidden` hides only the visual scrollbar;
  wheel, trackpad, touch, keyboard, and programmatic scrolling remain available.

`gutter="stable"` reserves the 12px traditional scrollbar surface instead of
overlaying it on content. It can be useful for long lists, table-adjacent
containers, settings pages, and fixed-layout dialogs, but is not the default
because small panels should not always lose content width.

```tsx
<AppScrollArea
  aria-label="Release notes"
  gutter="stable"
  orientation="vertical"
  role="region"
  style={{ maxHeight: 240 }}
  tabIndex={0}
>
  <ReleaseNotes />
</AppScrollArea>
```

Scroll areas do not receive `tabIndex` or `role="region"` automatically. Add
`tabIndex={0}` only when users need to focus the scrolling region directly, and
provide an accessible label with it. The forwarded ref and HTML attributes
target the native scrolling viewport; `className` and `style` target the outer
layout container. Use `viewportClassName` and `viewportStyle` when styling the
native viewport itself. Custom scrollbar controls are pointer-only and hidden
from the accessibility tree so the viewport remains the single keyboard and
assistive technology surface. Forced-colors mode falls back to the platform
scrollbar.

The WinUI scrollbar overlay is scoped to `AppScrollArea`; existing internal
library containers retain their native fallback until they are migrated. It does
not globally affect editors, third-party popups, form controls, or every element
on the page. Do not wrap an existing scroll container in another
`AppScrollArea`, use it as a substitute for virtual lists, or expect overflow to
occur without a constrained size.

## Dependencies and theming

The core component library does not depend on a third-party UI component
library. Built-in controls automatically follow the `light`, `dark`, or
`system` theme configured on `AppShell`.

Table features use TanStack Table only when the optional data entry point is
imported. Icons are supplied by the application; the Example uses
`lucide-react`.

### Migrating to 0.9

Version 0.9 removes the former `react-desktop-shell/antd` entry point and
`createAntdTheme`. Applications that also use Ant Design must manage that
library and its theme configuration independently.

## Optional Data View

Data-view components are available from the optional `react-desktop-shell/data`
subpath. Install TanStack Table alongside the shell when you use this entry:

```bash
npm install react-desktop-shell @tanstack/react-table
```

`@tanstack/react-table` is required when using `AppDataTable`. The fixed-row
virtualization runtime is included by `react-desktop-shell` and does not require
another consumer install.

`AppDataView` composes the toolbar or selection bar, table, and optional footer
into one bordered surface. `AppSelectionBar` lays out a selection count and
consumer-provided batch actions without owning selection state. `AppDataTable`
uses TanStack Table's `ColumnDef<TData>` directly.

The data table supports client-side pagination, client or manual sorting, optional built-in global
search and column filters opened from each column menu, manual/server-side filtering, column
visibility, controlled row selection, rectangular cell selection and TSV copy,
grouped headers, editable cells, expandable tree rows, infinite loading,
loading and empty states, comfortable and compact density, cell keyboard navigation, row activation, horizontal
scrolling, and opt-in column sizing. Compact density is the default. Column sizing
supports controlled or uncontrolled state, mouse and touch resizing, minimum
and maximum widths, per-column resize control, `onEnd` and `onChange` modes,
and double-click reset. Sticky table headers and controlled or uncontrolled
left/right column pinning compose with resizing and visibility. Sticky columns
show a small pin indicator in their headers and a subtle one-sided boundary only
after they reach their sticky position. The automatically pinned selection
column keeps the regular grid divider without adding another shadow. The table
does not provide column order dragging.

```tsx
import { useState } from 'react'
import type { ColumnDef, RowSelectionState } from '@tanstack/react-table'

import { AppToolbar } from 'react-desktop-shell'
import {
  AppDataTable,
  AppDataView,
  AppSelectionBar,
  type AppDataTableCellRange,
} from 'react-desktop-shell/data'

type Student = {
  id: string
  name: string
  category: string
  status: string
}

const columns: ColumnDef<Student>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'category', header: 'Category' },
  { accessorKey: 'status', header: 'Status' },
]

function StudentsView({ students }: { students: Student[] }) {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const selectedCount = Object.values(rowSelection).filter(Boolean).length

  return (
    <AppDataView
      toolbar={
        <AppToolbar
          appearance="flat"
          status={`${students.length} students`}
        />
      }
      selectionBar={
        selectedCount > 0 ? (
          <AppSelectionBar
            count={selectedCount}
            onClear={() => setRowSelection({})}
          />
        ) : null
      }
      footer={`Showing ${students.length} students`}
    >
      <AppDataTable
        columns={columns}
        data={students}
        getRowId={(student) => student.id}
        rowSelection={{
          value: rowSelection,
          onChange: setRowSelection,
          selectAllMode: 'filtered',
        }}
      />
    </AppDataView>
  )
}
```

Provide a stable `getRowId` when enabling row selection, sorting, or filtering.
The table never adds fields to or mutates input data.

`rowSelection.mode` defaults to `'multiple'`. Both modes reuse one leading
selection/status column rather than adding a separate Corner column. Multiple
mode uses a 44px column with centered checkboxes. Single mode narrows the same
column to 16px and replaces the checkboxes with a selected-row accent indicator;
clicking a selectable row replaces the current selection. The status column
header remains intentionally blank.

In multiple mode, `rowSelection.selectAllMode` defaults to `'filtered'`. The header
checkbox selects or clears only selectable rows in the current filtered result.
Use `'all'` to make it operate on all data rows instead. Changing filters does
not automatically clear already selected rows outside the filtered result.
When pagination is enabled, use `'page'` to select or clear only the current
page; `'filtered'` continues to include matching rows on every page.

Use TanStack's nested `columns` definitions for multi-level grouped headers.
Sticky headers account for every group row while sorting, filtering, resizing,
pinning, and navigation remain attached to leaf columns.

Pass `editing` to opt into double-click, Enter, or F2 editing. The default text
editor commits on Enter or blur and cancels on Escape; `renderEditor` supports
typed or domain-specific controls. `onCommit` may be asynchronous, and a
rejected commit keeps the editor open and calls `onError`.

Pass `treeRows={{ getSubRows }}` for expandable hierarchical data. Expansion
can be controlled, indentation is configurable, and the first visible data
column receives the disclosure control. For cursor-based data sources,
`infiniteLoading` calls `onLoadMore` once when the viewport approaches its
bottom and can render an inline loading row. It composes with virtualization.

Each ordinary column header separates its sort target from a column menu
containing only the core sorting and filtering actions. The column panel uses
the shared popover positioning and context-menu action styling, while only the
filter option list scrolls. Column menus are part of the default desktop
interaction and do not require additional props. The internal selection/status
column has no menu.

The body uses a roving cell focus model. Press `Tab` to enter the current data
cell, arrow keys to move between visible cells, `Home` or `End` to move within
the row, and `Ctrl+Home` or `Ctrl+End` to move to the first or last data cell.
Interactive descendants such as links, buttons, inputs, and checkboxes retain
their native keyboard behavior. Pressing `Enter` in a data cell invokes
single-row selection and invokes `onRowClick` when that callback is provided.

Pass `cellSelection` to enable Excel-style cell interaction independently of
`rowSelection`. Click selects one cell, pointer dragging selects a logical
rectangle, and `Shift` + click or `Shift` + arrow extends from the current
anchor. A plain arrow key collapses the range to the next active cell.
The native `copy` event (including `Ctrl+C`, `Cmd+C`, and browser/WebView Edit →
Copy) copies the current rectangle as tab-separated rows in the current sorted
and filtered order, including offscreen virtual rows. Hidden and internal control
columns are excluded. Cell ranges are scoped to the current page and clear when
an endpoint is no longer present after pagination, filtering, data, or column
visibility changes. Set `copy: false` to leave native copy handling untouched.

```tsx
const [cellRange, setCellRange] = useState<AppDataTableCellRange | null>(null)

<AppDataTable
  columns={columns}
  data={students}
  getRowId={(student) => student.id}
  cellSelection={{
    value: cellRange,
    onChange: setCellRange,
    copy: true,
  }}
  getCellCopyValue={(cell) => String(cell.getValue() ?? '')}
/>
```

For custom context-menu or toolbar actions, pass a clipboard writer and use
the table handle. The writer has the same shape as `AppCopyableText`'s `copy`
prop, so the host can provide the implementation for browsers, WebViews,
Electron, or other runtimes:

```tsx
const tableRef = useRef<AppDataTableHandle | null>(null)

<AppDataTable
  ref={tableRef}
  cellSelection={{
    value: cellRange,
    onChange: setCellRange,
    copy: (text) => window.nativeBridge.clipboard.writeText(text),
  }}
  columns={columns}
  data={students}
/>

<button onClick={() => tableRef.current?.copySelectedCells()}>
  Copy selected cells
</button>
```

`copySelectedCells()` returns an explicit result with `copied`, `skipped`, or
`failed` status. `copy: false` disables both native and imperative cell copy.
When the host does not expose writable `clipboardData`, native copy events use
the configured writer as a fallback. If no writer is provided, imperative
copies use the Web Clipboard API and then the browser's native copy command
when available. `onCopy` and `onCopyError` can be used for the same feedback
lifecycle as `AppCopyableText`.

The range stores only stable `{ rowId, columnId }` anchor and focus endpoints;
its size is constant regardless of how many cells it covers. Copy values come
from the table data model, not rendered React nodes or DOM text. Interactive
descendants such as buttons, links, form controls, and editable content keep
their native pointer and keyboard behavior.

The default compact layout uses a 36px header and 38px data rows. Pass
`density="comfortable"` for a 44px header and 48px rows. Table backgrounds
continue to inherit shell surface variables; header, hover, selected, pressed,
focus, border, and accent visuals use the corresponding semantic
`--app-data-*` and `--rds-state-*` tokens.

### Client-side pagination

Enable the built-in client-side pagination row model with `pagination`. Search
and column filters run against the full data set, sorting runs next, and only
then are the resulting rows split into pages. Pass the complete `data` array;
the application should not call `slice()` before rendering the table.

```tsx
<AppDataTable
  data={students}
  columns={columns}
  pagination={{
    defaultValue: {
      pageIndex: 0,
      pageSize: 10,
    },
    pageSizeOptions: [10, 20, 50],
  }}
/>
```

`pagination={true}` uses a 10-row initial page and the default page-size
choices of 10, 20, and 50. The object form supports uncontrolled state through
`defaultValue`, or controlled state through `value` and `onChange`. Use
`rowSelection.selectAllMode: 'page'` when the header checkbox should affect only
the visible page. This version supports client-side pagination only.

### Vertical row virtualization

For longer continuously scrolling data sets, enable fixed-height vertical row
virtualization inside a constrained scroll area:

```tsx
<AppDataView height="fill">
  <AppDataTable
    data={students}
    columns={columns}
    virtualization={{
      overscan: 5,
    }}
  />
</AppDataView>
```

Virtualization requires either a fill-height data view or an `AppDataTable
maxHeight`. It reduces rendered row DOM only: search,
column filtering, and sorting still run against the complete data set. The
default fixed row height follows `density` (38px for the default compact
density and 48px for comfortable). A custom `rowHeight` must match the actual
CSS row height.

Only fixed-height vertical row virtualization is supported. Dynamic row
heights and horizontal column virtualization are not supported. For roughly a
few hundred rows, consider pagination first; use virtualization when continuous
scrolling is important. Pagination and virtualization can be enabled together,
but only the current page is virtualized, so the benefit is usually limited.

### Filtering and column visibility

Pass `controls` for the optional built-in global search field and column filter
definitions. The top control row contains the global search; filter definitions
are opened from the matching column's ellipsis menu. Selecting options edits a
local draft and `Apply` commits it to TanStack Table's `columnFilters`; `Cancel`,
Escape, or an outside click discards the draft. Single filters use one string
value, while multiple filters use a string array. Without `controls`, no
additional control-bar DOM is rendered.

```tsx
const categoryOptions = Array.from(
  new Set(students.map((student) => student.category)),
).map((value) => ({ value, label: value }))

<AppDataTable
  data={students}
  columns={columns}
  controls={{
    search: true,
    filters: [
      {
        columnId: 'category',
        label: 'Category',
        options: categoryOptions,
      },
      {
        columnId: 'status',
        label: 'Status',
        mode: 'multiple',
        options: [
          { value: 'Active', label: 'Active' },
          { value: 'Paused', label: 'Paused' },
        ],
      },
    ],
  }}
/>
```

Built-in control text follows the surrounding `AppShell` locale. The combined
clear-all button is hidden by default; set `controls.clearAll` to `true` to show
it when search or filter state is active. The filter menu also provides local
option search and, for multiple filters, selects or clears only the options
currently visible in that search result.

```tsx
<AppDataTable
  data={students}
  columns={columns}
  controls={{
    search: true,
    filters: studentFilters,
    clearAll: true,
  }}
/>
```

When a filter definition does not provide `filterFn`, single mode compares the
cell value with the selected string and multiple mode checks whether the cell
value is included in the selected string array. A `filterFn` already declared
on the matching `ColumnDef` takes precedence; otherwise a filter definition can
provide its own `filterFn`.

Global filtering supports both TanStack built-in filter names and compatible
custom functions through `globalFilterFn`. Use the existing state props to make
the built-in controls controlled:

```tsx
const [globalFilter, setGlobalFilter] = useState('')

<AppDataTable
  data={students}
  columns={columns}
  globalFilter={globalFilter}
  onGlobalFilterChange={setGlobalFilter}
/>
```

Column filters target stable column IDs. Custom named filter functions can be
registered with `filterFns` and referenced by each `ColumnDef.filterFn`.

```tsx
import type { ColumnFiltersState } from '@tanstack/react-table'

const [columnFilters, setColumnFilters] =
  useState<ColumnFiltersState>([])

<AppDataTable
  data={students}
  columns={columns}
  columnFilters={columnFilters}
  onColumnFiltersChange={setColumnFilters}
/>
```

Column visibility uses TanStack column IDs. A column with
`enableHiding: false` should not be offered by the toolbar's column menu. The
internal selection column is always protected from hiding.

```tsx
import type { VisibilityState } from '@tanstack/react-table'

const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
  lastActivity: false,
})

<AppDataTable
  data={students}
  columns={columns}
  columnVisibility={columnVisibility}
  onColumnVisibilityChange={setColumnVisibility}
/>
```

Hidden columns retain their sorting and filtering state. Changing a filter also
does not clear row selection. For server-side filtering, provide already
filtered data and enable `manualFiltering`; the component still reports filter
state changes from its built-in controls but does not filter the rows again.

```tsx
<AppDataTable
  data={serverFilteredData}
  columns={columns}
  columnFilters={columnFilters}
  onColumnFiltersChange={setColumnFilters}
  manualFiltering
/>
```

`AppDataView.toolbar` remains available for advanced application-specific
controls, actions, and status layouts. Using it together with AppDataTable's
built-in `controls` is supported, but produces two control rows; choose one or
both based on the page's needs.

### Column sizing

Column dimensions use TanStack Table's native `ColumnDef` fields. Set `size`,
`minSize`, and `maxSize` on each column, and use `enableResizing: false` for a
column that must remain fixed. Resizing is disabled by default and uses the
`onEnd` mode when enabled; `onEnd` avoids committing high-frequency width
updates while the pointer is moving.

```tsx
const columns: ColumnDef<Student>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    size: 220,
    minSize: 140,
    maxSize: 400,
  },
  {
    id: 'actions',
    header: 'Actions',
    size: 100,
    minSize: 100,
    maxSize: 100,
    enableResizing: false,
  },
]

<AppDataTable
  data={students}
  columns={columns}
  enableColumnResizing
/>
```

Pass `columnSizing` for controlled sizing, or use `defaultColumnSizing` for an
uncontrolled initial value. Dragging supports mouse and touch input. Double-click
a resize handle to restore that column's `ColumnDef.size` without changing other
table state.

```tsx
import type {
  ColumnResizeMode,
  ColumnSizingState,
} from '@tanstack/react-table'

const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({})
const [resizeMode, setResizeMode] = useState<ColumnResizeMode>('onEnd')

<AppDataTable
  data={students}
  columns={columns}
  enableColumnResizing
  columnSizing={columnSizing}
  onColumnSizingChange={setColumnSizing}
  columnResizeMode={resizeMode}
/>
```

Column visibility and sizing remain independent, so hiding and showing a column
does not discard its stored size. Persisting `columnSizing` is the application's
responsibility; the component does not read from or write to `localStorage`.

`AppDataTable` respects the exact TanStack column sizes. When the total column
width is smaller than the container, unused space remains as table surface
instead of stretching columns.

### Sticky header and column pinning

Sticky headers remain inside the AppDataTable scroll container. Pass a numeric
or CSS `maxHeight` to create vertical scrolling within that same container;
horizontal header and body scrolling therefore stay synchronized. Sticky column
state is reflected locally in the affected header and only the active sticky
boundary receives the visual shadow.

```tsx
<AppDataTable
  data={students}
  columns={columns}
  stickyHeader
  maxHeight={480}
/>
```

### Sticky columns in their original order

Use stable column IDs with `stickyColumns` when a column should retain its
original position and only stick after horizontal scrolling brings it to the
left edge:

```tsx
<AppDataTable
  data={students}
  columns={columns}
  stickyColumns={['category']}
/>
```

Unlike TanStack column pinning, this does not move the column into a left or
right group. Multiple sticky columns accumulate from the left in their current
visible table order, regardless of the order of IDs in `stickyColumns`. Hidden
columns and unknown IDs are ignored. Resizing a sticky column automatically
updates the offsets of sticky columns after it. Active sticky columns display a
small pin indicator in the header; their boundary shadow appears only after the
column has reached the sticky position during horizontal scrolling.

`columnPinning` continues to move columns into TanStack's pinned regions and
takes precedence when the same ID also appears in `stickyColumns`. Visible
left-pinned columns occupy the space before original-order sticky columns.

### Row context-menu events

`AppDataTable` reports context-menu events for non-interactive areas of data
rows. Use `useAppContextMenu` inside `AppProvider` or `AppShell` when those events should open
the shared application menu layer:

```tsx
const contextMenu = useAppContextMenu()

<AppDataTable
  data={rows}
  columns={columns}
  onRowContextMenu={(row, event) => {
    event.preventDefault()

    contextMenu.open({
      x: event.clientX,
      y: event.clientY,
      trigger: event.currentTarget,
      items: [
        {
          key: 'open',
          label: 'Open',
          onClick: () => openRow(row.original),
        },
      ],
    })
  }}
/>
```

`AppDataTable` itself still provides only the event. Call
`event.preventDefault()` when displaying a custom menu. Right-clicking a row
does not select it, and right-clicking an interactive element such as a button,
input, select, or link does not invoke the row callback.

Virtualized rows may be unmounted while scrolling, so do not retain the row
`event.currentTarget`. Store stable data such as `row.id`, `row.original`, and
the mouse `clientX`/`clientY` coordinates instead.

### Fill remaining height

Use `height="fill"` when a data view should occupy its parent's available
height and give the remaining space to the table. The parent must have a
definite height, and intermediate flex children usually need `min-height: 0`
so they can shrink when a toolbar wraps or a selection bar appears.

```tsx
<div style={{ height: '100%', minHeight: 0 }}>
  <AppDataView
    height="fill"
    toolbar={
      <AppToolbar
        appearance="flat"
        status={`${students.length} students`}
      />
    }
    selectionBar={
      selectedCount > 0 ? (
        <AppSelectionBar
          count={selectedCount}
          onClear={() => setRowSelection({})}
        />
      ) : null
    }
  >
    <AppDataTable
      data={students}
      columns={columns}
      stickyHeader
    />
  </AppDataView>
</div>
```

The table's existing `.app-data-table__scroll` element remains the only
vertical and horizontal scroll container. `height="fill"` does not read or
derive the window height. If `maxHeight` is also provided, it remains an upper
bound on that internal scroll area. Pages that do not have a definite parent
height should keep the default `height="auto"` behavior.

Column pinning uses stable TanStack column IDs. Offsets are derived from the
current column sizes, so resizing a pinned column immediately updates the pinned
layout. Boundary shadows mark only the last left-pinned and first right-pinned
layout. Boundary shadows mark only the last left-pinned and first right-pinned
columns; the automatically pinned selection column uses the regular grid
divider.

```tsx
import type { ColumnPinningState } from '@tanstack/react-table'

const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({
  left: ['name'],
  right: ['actions'],
})

<AppDataTable
  data={students}
  columns={columns}
  columnPinning={columnPinning}
  onColumnPinningChange={setColumnPinning}
/>
```

When `rowSelection` is enabled, the internal row-selection column is automatically
pinned to the left edge. It remains before user-pinned left columns and keeps
its mode-specific width: the single-selection indicator is narrow, while the
multiple-selection checkbox column is wider. It is always visible and is not
part of the user-managed `columnPinning` state, so applications do not need to
add the exported internal selection-column ID to their pinning configuration.

Hiding a pinned column does not remove its ID from `columnPinning`; showing it
again restores the pinned position and existing size. Pinning menus and state
persistence belong to the application. Column order dragging is a separate
concern.

### Data view API

```tsx
export interface AppDataViewProps {
  height?: 'auto' | 'fill'
  toolbar?: ReactNode
  selectionBar?: ReactNode
  footer?: ReactNode
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export interface AppSelectionBarProps {
  count: number
  label?: ReactNode
  actions?: ReactNode
  onClear?: () => void
  className?: string
  style?: CSSProperties
}

export interface AppDataTableRowSelectionOptions<TData> {
  value: RowSelectionState
  onChange: OnChangeFn<RowSelectionState>
  enableRowSelection?: TableOptions<TData>['enableRowSelection']
  mode?: 'single' | 'multiple'
  selectAllMode?: 'all' | 'filtered' | 'page'
}

export interface AppDataTableCellPosition {
  rowId: string
  columnId: string
}

export interface AppDataTableCellRange {
  anchor: AppDataTableCellPosition
  focus: AppDataTableCellPosition
}

export type AppDataTableCopyWriter = (
  text: string,
) => void | Promise<void>

export interface AppDataTableCellSelectionOptions {
  copy?: boolean | AppDataTableCopyWriter
  value?: AppDataTableCellRange | null
  onChange?: (range: AppDataTableCellRange | null) => void
  onCopy?: (text: string) => void
  onCopyError?: (error: unknown) => void
}

export type AppDataTableCopyResult =
  | { status: 'copied'; range: AppDataTableCellRange }
  | { status: 'skipped'; reason: 'disabled' | 'no-selection' }
  | { status: 'failed'; error: unknown; range: AppDataTableCellRange }

export interface AppDataTableHandle {
  copySelectedCells(): Promise<AppDataTableCopyResult>
  getCellSelection(): AppDataTableCellRange | null
}

export interface AppDataTableFilterOption {
  value: string
  label: ReactNode
}

export interface AppDataTableFilterDefinition<TData> {
  columnId: string
  label: ReactNode
  options: AppDataTableFilterOption[]
  mode?: 'single' | 'multiple'
  filterFn?: FilterFn<TData>
}

export interface AppDataTableControlsOptions<TData> {
  search?: boolean
  filters?: AppDataTableFilterDefinition<TData>[]
  clearAll?: boolean
}

export interface AppDataTablePaginationOptions {
  value?: PaginationState
  defaultValue?: PaginationState
  onChange?: OnChangeFn<PaginationState>
  pageSizeOptions?: number[]
  showPageSizeSelector?: boolean
  showFirstLastButtons?: boolean
  autoResetPageIndex?: boolean
}

export interface AppDataTableVirtualizationOptions {
  /** Defaults to 48 for comfortable density and 38 for compact density. */
  rowHeight?: number
  /** Extra rows rendered before and after the visible range. */
  overscan?: number
}

export interface AppDataTableEditingOptions<TData> {
  onCommit: (edit: AppDataTableEditCommit<TData>) => void | Promise<void>
  isCellEditable?: (cell: Cell<TData, unknown>) => boolean
  renderEditor?: (props: AppDataTableEditorProps<TData>) => ReactNode
  commitOnBlur?: boolean
  onError?: (error: unknown, edit: AppDataTableEditCommit<TData>) => void
}

export interface AppDataTableTreeRowsOptions<TData> {
  getSubRows: (row: TData, index: number) => TData[] | undefined
  expanded?: ExpandedState
  defaultExpanded?: ExpandedState
  onExpandedChange?: OnChangeFn<ExpandedState>
  indentSize?: number
  expandLabel?: (row: Row<TData>, expanded: boolean) => string
}

export interface AppDataTableInfiniteLoadingOptions {
  hasMore: boolean
  onLoadMore: () => void | Promise<void>
  loading?: boolean
  threshold?: number
  loadingContent?: ReactNode
  onError?: (error: unknown) => void
}

export interface AppDataTableProps<TData> {
  data: TData[]
  columns: ColumnDef<TData>[]
  controls?: AppDataTableControlsOptions<TData>
  pagination?: boolean | AppDataTablePaginationOptions
  virtualization?: boolean | AppDataTableVirtualizationOptions
  editing?: AppDataTableEditingOptions<TData>
  treeRows?: AppDataTableTreeRowsOptions<TData>
  infiniteLoading?: AppDataTableInfiniteLoadingOptions
  getRowId?: TableOptions<TData>['getRowId']
  rowSelection?: AppDataTableRowSelectionOptions<TData>
  cellSelection?: boolean | AppDataTableCellSelectionOptions
  getCellCopyValue?: (cell: Cell<TData, unknown>) => string
  sorting?: SortingState
  defaultSorting?: SortingState
  onSortingChange?: OnChangeFn<SortingState>
  manualSorting?: boolean
  globalFilter?: unknown
  defaultGlobalFilter?: unknown
  onGlobalFilterChange?: OnChangeFn<unknown>
  globalFilterFn?: TableOptions<TData>['globalFilterFn']
  columnFilters?: ColumnFiltersState
  defaultColumnFilters?: ColumnFiltersState
  onColumnFiltersChange?: OnChangeFn<ColumnFiltersState>
  filterFns?: TableOptions<TData>['filterFns']
  manualFiltering?: boolean
  columnVisibility?: VisibilityState
  defaultColumnVisibility?: VisibilityState
  onColumnVisibilityChange?: OnChangeFn<VisibilityState>
  enableColumnResizing?: boolean
  columnSizing?: ColumnSizingState
  defaultColumnSizing?: ColumnSizingState
  onColumnSizingChange?: OnChangeFn<ColumnSizingState>
  columnResizeMode?: ColumnResizeMode
  stickyHeader?: boolean
  stickyColumns?: string[]
  maxHeight?: number | string
  enableColumnPinning?: TableOptions<TData>['enableColumnPinning']
  columnPinning?: ColumnPinningState
  defaultColumnPinning?: ColumnPinningState
  onColumnPinningChange?: OnChangeFn<ColumnPinningState>
  loading?: boolean
  loadingContent?: ReactNode
  emptyContent?: ReactNode
  density?: 'comfortable' | 'compact'
  onRowClick?: (row: Row<TData>, event: MouseEvent<HTMLTableRowElement>) => void
  onRowContextMenu?: (
    row: Row<TData>,
    event: MouseEvent<HTMLTableRowElement>,
  ) => void
  className?: string
  style?: CSSProperties
}
```

## App Page

`AppPage` provides a consistent content-page layout with a title, description, actions area, and a subtle enter animation.

```tsx
<AppPage
  title="Settings"
  description="Manage application preferences."
>
  <SettingsPanel />
</AppPage>
```

Use `actions` for page-level commands rendered in the top-right of the page header.

```tsx
<AppPage
  title="Students"
  actions={<button>Add student</button>}
>
  <StudentList />
</AppPage>
```

`AppPage` plays a subtle fade-and-rise enter animation by default and respects `prefers-reduced-motion`. Pass `animated={false}` to disable it.

```tsx
<AppPage animated={false}>
  <StaticContent />
</AppPage>
```

Use `layout="fill"` when the page must occupy a constrained parent height and
give its content the remaining space. The default `layout="flow"` keeps the
page at its natural content height.

```tsx
<AppPage layout="fill" title="Students">
  <StudentTable />
</AppPage>
```

CSS animations replay when React remounts the page. Use a `key` when switching pages.

```tsx
<AppPage
  key={activePage}
  title={currentPage.title}
  description={currentPage.description}
>
{renderPage(activePage)}
</AppPage>
```

### Side Pane

`AppSidePane` is a contextual pane docked to the right side of `AppPage`. It is suited for detail views, edit forms, properties, and contextual settings. Use `AppDialog` instead for confirmations, destructive decisions, or short modal tasks.

```tsx
const [open, setOpen] = useState(false)
const [paneWidth, setPaneWidth] = useState(380)

<AppPage
  title="Classes"
  sidePane={
    <AppSidePane
      open={open}
      title="Edit class"
      width={paneWidth}
      minWidth={320}
      maxWidth={560}
      resizable
      onWidthChange={setPaneWidth}
      onClose={() => setOpen(false)}
      footer={
        <>
          <button onClick={() => setOpen(false)}>Cancel</button>
          <button onClick={save}>Save</button>
        </>
      }
    >
      <ClassForm />
    </AppSidePane>
  }
>
  <ClassList />
</AppPage>
```

When open, the pane occupies fixed width inside the page and the main content shrinks. It does not render a mask or modal overlay. `width` makes the pane controlled; omit it to use `defaultWidth`. Resizing clamps to `minWidth`, `maxWidth`, and 55% of the available `AppPage` width.

### Preserving Page State

With React 19.2+, `AppPage` works well with React `Activity` for desktop-style page navigation. `Activity` can preserve page UI, DOM state, and internal component state while a page is hidden, while `AppPage` continues to provide the visible page layout and enter animation.

```tsx
import { Activity } from 'react'

{pages.map((page) => (
  <Activity
    key={page.key}
    mode={activePage === page.key ? 'visible' : 'hidden'}
  >
    <AppPage
      title={page.title}
      description={page.description}
    >
      {renderPage(page.key)}
    </AppPage>
  </Activity>
))}
```

The enter animation may replay when an `Activity` becomes visible, depending on browser animation behavior. `AppPage` also continues to support `prefers-reduced-motion`.

## Settings Group and Row

`AppSettingsGroup` and `AppSettingsRow` provide desktop-style setting groups and rows for organizing controls from any UI library. They handle the section surface, separators, labels, descriptions, optional icons, and responsive control placement without owning form state.

```tsx
<AppSettingsGroup
  title="General"
  description="Manage application behavior."
>
  <AppSettingsRow
    title="Theme"
    description="Choose the application appearance."
    control={<ThemeSelect />}
  />

  <AppSettingsRow
    title="Start at login"
    control={<Switch />}
  />
</AppSettingsGroup>
```

These components do not provide controls such as `Switch` or `Select`; pass any React node through `control`. A disabled row only applies disabled text styling and `aria-disabled` to the row. It cannot safely alter an arbitrary control, so disable the actual control as well:

```tsx
<AppSettingsRow
  title="Reminder time"
  disabled={!reminderEnabled}
  control={<Select disabled={!reminderEnabled} />}
/>
```

## App Toolbar

`AppToolbar` is a lightweight desktop command surface for page tools, supporting start, passive status, and end regions. It uses the bordered `surface` appearance by default. Use `appearance="flat"` when the toolbar is already inside a card, dialog, side pane, or another bordered surface.

```tsx
<AppToolbar
  start={<Search />}
  status={<span>12 projects</span>}
  end={<Button>New</Button>}
/>
```

```tsx
<AppCard>
  <AppToolbar appearance="flat" end={<Button>Save</Button>} />
</AppCard>
```

Pass arbitrary controls through `start` and `end`, or use `actions` for shared
commands that render as buttons and automatically move into an overflow menu.
Use `status` for passive information such as counts, synchronization state, or
the current data range. When `children` is provided, AppToolbar renders custom
content mode; `start`, `status`, `end`, and `actions` are ignored.

`AppPage.actions` places primary page actions beside the page title. `AppToolbar` belongs below the page header and organizes content tools such as search, filters, status, import, and export controls.

## Menu Flyout

`AppMenuFlyout` provides a lightweight, nested command menu anchored to a
trigger. It defaults to `bottom-start`, automatically flips or clamps near the
viewport edge, and supports icons, disabled commands, danger styling, and
separators.

```tsx
<AppMenuFlyout
  items={[
    { key: 'rename', label: 'Rename' },
    { type: 'separator' },
    { key: 'delete', label: 'Delete', danger: true },
  ]}
  onSelect={(key) => console.log(key)}
>
  <button type="button">More</button>
</AppMenuFlyout>
```

Use `commandId` to execute a command from `AppCommandProvider`, or `onSelect`
for application-owned selection. The menu opens from click,
ArrowDown, or ArrowUp and supports looping arrow navigation, Home, End, Enter,
Space, Escape, and Tab. Selection and Escape restore focus to the trigger;
Tab closes without trapping focus.

Use `AppMenuFlyout` for a button-triggered command list and `AppContextMenu`
for right-click menus. Items support recursive submenus, checked state,
shortcuts, and shared command metadata; radio groups and controlled open state
remain application-owned. An empty `items` array does not open a menu. Tab and
Shift+Tab close an open menu without preventing normal browser focus
navigation.

## Split Button

`AppSplitButton` combines a primary command with an `AppMenuFlyout` containing
alternate commands. The left and right sides remain separate Tab stops. It
supports the same `size` values as `AppButton`; compact split buttons use the
shared 28px compact control height.

```tsx
<AppSplitButton
  icon={<ExportIcon />}
  label="Export"
  items={[
    { key: 'pdf', label: 'Export PDF' },
    { key: 'image', label: 'Export image' },
  ]}
  onClick={exportDefault}
  onSelect={exportAs}
/>
```

`disabled` disables both sides. Use `menuDisabled` when the primary command
should remain available but alternate choices are temporarily unavailable.
The menu defaults to `bottom-end` and retains all AppMenuFlyout positioning,
dismissal, and keyboard behavior. An empty `items` array automatically disables
the menu side while leaving the primary action available. When `label` is an
icon or another ReactNode without readable text, provide `ariaLabel` explicitly:

```tsx
<AppSplitButton
  ariaLabel="Export"
  label={<ExportIcon />}
  items={exportItems}
/>
```

## Title Bar

`AppTitleBar` renders the custom title bar UI. Window actions are provided by the host application through callbacks, making it compatible with Wails, Electron, Tauri, or other desktop runtimes.

```tsx
<AppTitleBar
  title="My App"
  icon={<AppIcon />}
  center={<WorkspaceSwitcher />}
  actions={<ToolbarActions />}
  onMinimize={handleMinimize}
  maximized={maximized}
  onToggleMaximize={handleToggleMaximize}
  onClose={handleClose}
/>
```

If `onMinimize`, `onToggleMaximize`, or `onClose` are omitted, clicking the matching button is a safe no-op. Pass `maximized` to switch the maximize button into its restore state. Use `center` for content geometrically centered in the full title bar, and `actions` for custom controls rendered to the left of the window buttons. When a direct `AppTitleBar` is passed to `AppShell.titleBar`, the shell places its pane toggle and app identity in the title bar's `leading` region so the center does not depend on the sidebar width or display mode.

## Rail

`AppRail` renders the navigation surface and includes a subtle direction-aware selection indicator animation.

Disabled rail items cannot be selected and do not trigger `onChange`. A controlled `value` may still reference a disabled item; `AppRail` does not modify the host application's selection state.

Rail link items and submenu parents support passive badges for counts and short status text.

```tsx
const items = [
  {
    key: 'activity',
    label: 'Activity',
    icon: <ActivityIcon />,
    badge: 3,
    badgeAriaLabel: '3 unread activities',
  },
]
```

Badges are display-only and are not separate click targets. Use them for numbers or short text such as `New`, not buttons, inputs, or complex interactive content. In a collapsed rail, a badge becomes a small status dot on the icon; submenu flyouts continue to show the full badge. Provide `badgeAriaLabel` for complex or non-text badge content. Child badges are not automatically aggregated onto their submenu parent.

## Groups

Use group entries to separate related navigation items. Group labels are hidden while the rail is collapsed.

```tsx
{
  type: 'group',
  label: 'Workspace',
}
```

## Hierarchical Navigation

Use submenu entries for one level of native-like hierarchy. Submenu parents toggle expansion and do not call `onChange`; submenu children call `onChange(child.key)`.

```tsx
<AppRail
  value={active}
  onValueChange={setActive}
  items={[
    {
      key: 'home',
      label: 'Home',
      icon: <Home />,
    },
    {
      type: 'submenu',
      key: 'workspace',
      label: 'Workspace',
      icon: <Folder />,
      children: [
        { key: 'files', label: 'Files' },
        { key: 'recent', label: 'Recent' },
      ],
    },
  ]}
/>
```

`AppRail` currently supports one level of submenu nesting. Active children automatically expand their parent when `value` changes. While collapsed, submenu children are shown in a flyout instead of inline.

## Footer Items

Footer items stay pinned to the bottom of the rail.

```tsx
<AppRail
  value={active}
  onValueChange={setActive}
  items={items}
  footerItems={[
    {
      key: 'settings',
      label: 'Settings',
      icon: <Settings size={16} />,
    },
  ]}
/>
```

## Pane Display Mode

Prefer `AppShell` for WinUI-style pane display. `displayMode` controls how the Navigation Pane is presented: `expanded` shows the full pane, `compact` shows the icon rail, `minimal` hides the pane until the hamburger opens an overlay, and `auto` resolves from the actual `AppShell` width.

```tsx
<AppShell
  title="FlowGo"
  sidebar={{
    displayMode: 'auto',
    expandedWidth: 316,
    compactWidth: 62,
    expandedBreakpoint: 1008,
    compactBreakpoint: 640,
  }}
  rail={<AppRail value={active} items={items} onValueChange={setActive} />}
/>
```

`displayMode` and pane open state are separate. `isPaneOpen` only applies to the minimal overlay pane.

```tsx
<AppShell
  sidebar={{
    displayMode,
    onDisplayModeChange: setDisplayMode,
    isPaneOpen,
    onPaneOpenChange: setPaneOpen,
  }}
/>
```

The older `collapsed`, `defaultCollapsed`, and `onCollapsedChange` sidebar options are still supported for compatibility. `collapsed={false}` maps to `expanded`, and `collapsed={true}` maps to `compact`; `displayMode` takes priority when both are supplied.

`AppRail` can still collapse by itself when the viewport width is below `collapseBreakpoint`, which defaults to `700`. Use `onCollapsedChange` to observe uncontrolled auto-collapse changes.

```tsx
<AppRail
  onCollapsedChange={setCollapsed}
  items={items}
/>
```

Pass `collapsed` to fully control the collapsed state.

```tsx
<AppRail
  collapsed={collapsed}
  items={items}
/>
```

## CSS Variables

Override variables on `.app-shell`, `.app-page`, `.app-rail`, and `.app-title-bar` to customize the components.

```css
.app-shell {
  --app-shell-chrome-bg: #f3f3f3;
  --app-shell-content-bg: #f7f8fa;
  --app-shell-content-margin: 0;
  --app-shell-content-radius: 10px 0 0 0;
}

.app-page {
  --app-page-padding: 20px;
}

.app-rail {
  --app-rail-width: 316px;
  --app-rail-accent-color: #ff4d4f;
}

.app-title-bar {
  --app-title-bar-height: 38px;
}
```

| Variable                           | Default               |
| ---------------------------------- | --------------------- |
| `--app-shell-chrome-bg`            | `#e8e9ec`             |
| `--app-shell-content-bg`           | `#f7f8fa`             |
| `--app-shell-surface-bg`           | `#ffffff`             |
| `--app-shell-text-color`           | `#1f1f1f`             |
| `--app-shell-muted-text-color`     | `#707070`             |
| `--app-shell-disabled-text-color`  | `rgb(0 0 0 / 36%)`   |
| `--app-shell-hover-bg`             | `rgb(0 0 0 / 5%)`     |
| `--app-shell-control-hover-bg`     | `#d4d4d4`             |
| `--app-shell-active-bg`            | `rgb(17 94 163 / 8%)` |
| `--app-shell-border-color`         | `rgb(0 0 0 / 8%)`     |
| `--app-shell-accent-color`         | `#115ea3`             |
| `--app-shell-accent-hover-color`   | `#0f548f`             |
| `--app-shell-accent-pressed-color` | `#0c4f87`             |
| `--app-shell-accent-text-color`    | `#ffffff`             |
| `--app-shell-focus-ring-color`     | `var(--app-shell-accent-color)` |
| `--app-shell-danger-bg`            | `#ef4444`             |
| `--rds-control-height-standard`    | `32px`                |
| `--rds-control-height-compact`     | `28px`                |
| `--rds-control-padding-inline-standard` | `12px`          |
| `--rds-control-padding-inline-compact`  | `8px`           |
| `--rds-control-font-size`          | `14px` (compact: `13px`) |
| `--rds-control-icon-size`          | `16px`                |
| `--rds-radius-control`              | `4px`                 |
| `--rds-radius-overlay`              | `8px`                 |
| `--rds-motion-slow`                  | `320ms`               |
| `--app-shell-pane-scrim-bg`        | `rgb(0 0 0 / 18%)`    |
| `--app-shell-pane-shadow`          | Layered right shadow  |
| `--app-shell-pane-content-reveal`  | `56px`                |
| `--app-shell-content-margin`       | `0 4px 4px 0` (`0` in minimal mode) |
| `--app-shell-content-radius`       | `var(--rds-radius-overlay)` (`0` in minimal mode) |
| `--app-shell-content-border-color` | `var(--app-shell-border-color)` |
| `--app-page-padding`               | `24px`                |
| `--app-page-header-gap`            | `8px`                 |
| `--app-page-content-gap`           | `24px`                |
| `--app-page-title-size`            | `28px`                |
| `--app-page-title-weight`          | `600`                 |
| `--app-page-text-color`            | `var(--app-shell-text-color, #1f1f1f)` |
| `--app-page-muted-text-color`      | `var(--app-shell-muted-text-color, #707070)` |
| `--app-rail-width`                 | `316px`               |
| `--app-rail-collapsed-width`       | `62px`                |
| `--app-rail-text-color`            | `var(--app-shell-text-color, #1f1f1f)` |
| `--app-rail-muted-text-color`      | `var(--app-shell-muted-text-color, rgba(0, 0, 0, 0.58))` |
| `--app-rail-hover-bg`              | `var(--app-shell-hover-bg, rgba(0, 0, 0, 0.05))` |
| `--app-rail-accent-color`          | `var(--app-shell-accent-color, #115ea3)` |
| `--app-rail-accent-bg`             | `var(--app-shell-active-bg, rgb(17 94 163 / 8%))` |
| `--app-rail-disabled-text-color`   | `var(--app-shell-disabled-text-color, rgb(0 0 0 / 36%))` |
| `--app-rail-bg`                    | `transparent`         |
| `--app-rail-flyout-bg`             | `var(--app-shell-surface-bg, #ffffff)` |
| `--app-rail-flyout-border-color`   | `var(--app-shell-border-color, rgb(0 0 0 / 10%))` |
| `--app-rail-flyout-shadow`         | `0 8px 24px rgb(0 0 0 / 16%)` |
| `--app-title-bar-height`           | `var(--app-titlebar-height, 38px)` |
| `--app-title-bar-text-color`       | `var(--app-shell-text-color, #1f1f1f)` |
| `--app-title-bar-icon-color`       | `var(--app-shell-accent-color, #115ea3)` |
| `--app-title-bar-hover-bg`         | `var(--app-shell-control-hover-bg, #d4d4d4)` |
| `--app-title-bar-danger-bg`        | `var(--app-shell-danger-bg, #ef4444)` |
| `--app-title-bar-bg`               | `transparent`         |

Child components use `AppShell` theme tokens as defaults while keeping their existing component-level CSS variables customizable.
Direct CSS-variable overrides remain available as an advanced escape hatch;
`themePreset` and `themeTokens` are preferred for application-wide color
themes because they preserve light/dark and interaction-state relationships.

## Context menu

`AppShell` keeps the browser or WebView context menu by default.

```tsx
<AppShell contextMenu="native">...</AppShell>
```

Use `contextMenu="app"` to let the shell own right-click behavior and render a consistent desktop menu layer.

```tsx
<AppShell contextMenu="app">
  <Workspace />
</AppShell>
```

Custom menus are data-driven and can wrap any single React element without changing its semantics.

```tsx
<AppContextMenu
  items={[
    { key: 'open', label: 'Open', onClick: openItem },
    {
      key: 'open-with',
      label: 'Open with',
      submenu: [
        { key: 'editor', label: 'Editor', onClick: openEditor },
        { key: 'preview', label: 'Preview', onClick: openPreview },
      ],
    },
    { key: 'copy', label: 'Copy', shortcut: 'Ctrl+C', onClick: copyItem },
    { type: 'separator' },
    { key: 'delete', label: 'Delete', danger: true, onClick: deleteItem },
  ]}
>
  <Item />
</AppContextMenu>
```

### Imperative context menus

`useAppContextMenu` opens dynamic menus through the same layer used by
`AppContextMenu`. The Hook must be used within `AppProvider` or `AppShell`.

```tsx
const contextMenu = useAppContextMenu()

<AppDataTable
  data={rows}
  columns={columns}
  onRowContextMenu={(row, event) => {
    event.preventDefault()

    contextMenu.open({
      x: event.clientX,
      y: event.clientY,
      trigger: event.currentTarget,
      items: [
        {
          key: 'open',
          label: 'Open',
          onClick: () => openRow(row.original),
        },
        { type: 'separator' },
        {
          key: 'delete',
          label: 'Delete',
          danger: true,
          onClick: () => deleteRow(row.original),
        },
      ],
    })
  }}
/>
```

`open()` uses viewport coordinates, so `clientX` and `clientY` are recommended.
Each call captures its current `items` and immediately replaces any open menu;
item callbacks can therefore close over the current business object. The Hook
does not manage row selection. In virtual lists, retain stable data rather than
assuming the trigger DOM will remain mounted.

Explicit imperative menus work with both `contextMenu="app"` and
`contextMenu="native"`; in native mode, call `event.preventDefault()` at the
trigger site. Calling `close()` uses the normal menu focus-restoration path.

When `contextMenu="app"` is enabled, the shell resolves menus in this order:

1. The nearest enabled `AppContextMenu`
2. Built-in editable element menu for `input`, `textarea`, and `contenteditable`
3. Built-in selected text menu
4. No menu

The built-in editable menu includes Undo, Cut, Copy, Paste, Delete, and Select all. Clipboard access uses the Web Clipboard API by default, and failures are handled without crashing the menu. Desktop hosts can provide their own adapter.

```tsx
<AppShell
  contextMenu="app"
  clipboard={{
    readText,
    writeText,
  }}
>
  <App />
</AppShell>
```

This is intended for Wails, Electron, Tauri, or other hosts that want to bridge native clipboard APIs without adding a runtime dependency to `react-desktop-shell`.

## Info bar

`AppInfoBar` provides inline persistent feedback for important application states, with semantic statuses, actions, and optional dismissal. It renders directly in the page layout and does not require a provider or global API.

```tsx
<AppInfoBar
  status="warning"
  title="Offline mode"
  message="Some cloud features are currently unavailable."
  action={<button onClick={retry}>Retry</button>}
  dismissible
  onDismiss={handleDismiss}
/>
```

## Tooltip

`AppTooltip` provides a short, non-interactive description on delayed hover or
keyboard focus. Icon-only triggers still need an accessible name; Tooltip
content supplements `aria-label` rather than replacing it. It defaults to a
`top` placement, a `500ms` hover delay, and a `320px` maximum width; keyboard
focus opens it immediately.

```tsx
<AppTooltip content="Refresh data">
  <button aria-label="Refresh">
    <RefreshIcon />
  </button>
</AppTooltip>
```

Native disabled form controls are wrapped automatically so pointer hover still
works without making the disabled control focusable:

```tsx
<AppTooltip content="Select a row first">
  <button disabled>Delete</button>
</AppTooltip>
```

Placement supports `top`, `bottom`, `left`, and `right`, plus `-start` and
`-end` alignment variants. The final placement may flip when the preferred side
does not have enough room.

```tsx
<AppTooltip content="Aligned help" placement="right-start" maxWidth={240}>
  <button>Details</button>
</AppTooltip>
```

Tooltip content must remain descriptive and non-interactive. Do not place
buttons, links, or inputs inside it; richer interactive guidance belongs in a
future `AppTeachingTip` or `AppPopover`.

## Teaching Tip

`AppTeachingTip` is a controlled, non-modal guidance card anchored to one
element. Unlike Tooltip, it supports a title, longer content, and primary or
secondary actions while remaining open until application state closes it.

```tsx
<AppTeachingTip
  open={showTip}
  onOpenChange={setShowTip}
  title="Batch export"
  content="You can now export multiple records at once."
  closeAriaLabel="关闭"
  primaryAction={{ label: 'Got it', onClick: acknowledgeFeature }}
>
  <button type="button">Export</button>
</AppTeachingTip>
```

TeachingTip does not control the trigger's own open state and only merges
`aria-describedby`; it does not overwrite an existing `aria-expanded` value.
Use `closeAriaLabel` to localize the dismiss button.

The default placement is `right` with a `360px` maximum width. It closes on
Escape, external pointer down, external scroll, resize, window blur, the close
button, or either action. Set `closeOnOutsidePointerDown={false}` for guidance
that should survive outside clicks, or `dismissible={false}` to hide the close
button. TeachingTip does not trap or automatically move focus.

This first version does not provide arrows, spotlight overlays, multi-step
tours, drag behavior, or automatic first-use persistence.

## File Drop Overlay

`AppFileDropOverlay` adds accepting and rejecting feedback while files are
dragged over a local region. It returns standard browser `File[]` values and
does not upload, parse, read, or convert their contents.

```tsx
<AppFileDropOverlay
  accept={['.xlsx', '.csv', 'application/pdf']}
  description="Excel, CSV, or PDF"
  onFiles={handleFiles}
  onReject={(files, reason) => console.warn(reason, files)}
  style={{ height: '100%' }}
>
  <AppPage />
</AppFileDropOverlay>
```

Extension rules are case-insensitive. Exact MIME types and wildcard groups
such as `image/*` are also supported. During protected browser drag events,
file names or MIME types may be unavailable, so the overlay can show a neutral
pending state. Final acceptance always happens on drop using the complete
`File[]`. A batch is rejected when any file fails the accept rules, or when
`multiple={false}` receives more than one file. `onReject` receives the full
batch and either a `type` or `multiple` reason. An empty `accept` list accepts
every file.

With children, the component creates a relative wrapper around the local drop
region. Pass `style={{ width: '100%', height: '100%' }}` when that wrapper must
fill its parent; no full-size dimensions are forced by default. Without
children, place it inside a positioned parent; it listens on that parent
without blocking ordinary interaction while idle. It never adds document-level
drag listeners.

Drag and drop must not be the only import path. Applications should also offer
a keyboard-accessible “Choose file” button. The component does not open a file
picker itself. Wails and Electron integrations receive the same browser File
API surface; native paths, permissions, IPC, and filesystem access remain the
application's responsibility, and an absolute path is not guaranteed.

This first version does not provide upload progress, previews, directory
recursion, size limits, count limits, or per-file partial acceptance.

## Dialog

`AppDialog` is a controlled, shell-managed modal dialog. It renders into the shell overlay layer, traps focus while open, restores focus on close, and closes on Escape by default. Overlay clicks do not close the dialog unless opted in.

```tsx
<AppDialog
  open={open}
  onOpenChange={setOpen}
  title="Edit student"
  description="Update this student's profile."
  actions={
    <>
      <button onClick={() => setOpen(false)}>Cancel</button>
      <button onClick={save}>Save</button>
    </>
  }
>
  <StudentForm />
</AppDialog>
```

Use `closeOnEscape={false}` to keep Escape from closing, `closeOnOverlayClick` to opt into overlay-click closing, `initialFocus` to choose the first focused element, and `width` to set the dialog width.

## Message box

`useAppMessageBox` provides a Promise-based command API bound to the current `AppShell`. It reuses the dialog system and queues multiple requests so only one message box is visible at a time.

```tsx
const messageBox = useAppMessageBox()

const confirmed = await messageBox.confirm({
  title: 'Delete student?',
  message: 'This action cannot be undone.',
  confirmText: 'Delete',
  cancelText: 'Cancel',
  danger: true,
})
```

For custom button sets, use `show`.

```tsx
const result = await messageBox.show({
  title: 'Save changes?',
  message: 'The document has unsaved changes.',
  buttons: [
    { key: 'cancel', label: 'Cancel' },
    { key: 'discard', label: 'Discard', danger: true },
    { key: 'save', label: 'Save', primary: true },
  ],
  defaultButton: 'save',
  cancelButton: 'cancel',
})
```

`show` resolves to the clicked button key. Escape resolves to `cancelButton` when one is provided, or `undefined` otherwise. `confirm` resolves to `true` for confirm and `false` for cancel or Escape.

## Toast

`useAppToast` provides short in-app notifications bound to the current `AppShell`. No extra provider is required.

```tsx
const toast = useAppToast()

toast.success('Saved successfully')
```

Use `show` for the full toast shape.

```tsx
toast.show({
  title: 'Student imported',
  message: '100 students were imported.',
  status: 'success',
})
```

Loading toasts default to `duration: 0`, so they stay visible until updated or dismissed. Other statuses default to `4000` milliseconds. Any `duration <= 0` disables auto-dismiss.

```tsx
const id = toast.show({
  title: 'Importing students',
  status: 'loading',
  duration: 0,
})

try {
  await importStudents()

  toast.update(id, {
    title: 'Import complete',
    status: 'success',
    duration: 3000,
  })
} catch {
  toast.update(id, {
    title: 'Import failed',
    status: 'error',
    duration: 5000,
  })
}
```

Toast actions run without automatically dismissing the toast.

```tsx
toast.show({
  title: 'File deleted',
  action: {
    label: 'Undo',
    onClick: restoreFile,
  },
})
```

Pass a stable `id` to update an existing toast instead of stacking duplicates.

```tsx
toast.show({
  id: 'network-status',
  title: 'Network disconnected',
  status: 'error',
})
```

Calling `show` again with the same id updates the existing toast. At most four toasts are visible by default; extra toasts wait in FIFO order and start their duration timer only after becoming visible. Hovering a toast pauses auto-dismiss and resumes with the remaining duration.

## API

### AppShellProps

| Prop               | Type            | Default     | Description                                      |
| ------------------ | --------------- | ----------- | ------------------------------------------------ |
| `locale`           | `'system' \| 'zh-CN' \| 'en-US'` | `'system'` | Controls all built-in component language, date formatting, weekday order, and time display. |
| `theme`            | `'system' \| 'light' \| 'dark'` | `'system'` | Controls the shell color theme. |
| `themePreset`      | `AppThemePreset` | `'blue'` | Selects a built-in accent color palette. |
| `themeTokens`      | `AppThemeTokens` | `undefined` | Overrides preset colors with typed common, light, and dark tokens. |
| `contextMenu`      | `'native' \| 'app'` | `'native'` | Controls whether native or shell-managed context menus are used. |
| `clipboard`        | `AppClipboardAdapter` | Web Clipboard API | Optional clipboard bridge used by shell-managed menus. |
| `toastOptions`     | `AppToastHostOptions` | `{ maxVisible: 4 }` | Optional toast host options. |
| `title`            | `ReactNode`     | `undefined` | App title rendered in the title bar leading area. |
| `icon`             | `ReactNode`     | `undefined` | Optional app icon rendered before the title bar app title. |
| `sidebar`          | `AppShellSidebarOptions` | `undefined` | Controls shell-owned sidebar collapse and widths. |
| `sidebarHeader`    | `ReactNode`     | `undefined` | Optional custom replacement for the title bar leading area. |
| `titleBar`         | `ReactNode`     | `undefined` | Remaining title bar content rendered after the app identity. |
| `rail`             | `ReactNode`     | `undefined` | Navigation rail content rendered beside content. |
| `children`         | `ReactNode`     | `undefined` | Main content rendered in the scrollable area.    |
| `className`        | `string`        | `undefined` | Additional class name for the root element.      |
| `style`            | `CSSProperties` | `undefined` | Inline styles for the root element.              |
| `contentClassName` | `string`        | `undefined` | Additional class name for the content element.   |
| `contentStyle`     | `CSSProperties` | `undefined` | Inline styles for the content element.           |

### AppShellSidebarOptions

| Prop                  | Type                           | Default | Description |
| --------------------- | ------------------------------ | ------- | ----------- |
| `displayMode`         | `PaneDisplayMode`              | `undefined` | Controlled pane display mode. |
| `defaultDisplayMode`  | `PaneDisplayMode`              | `'auto'` when `sidebar` is provided | Initial uncontrolled pane display mode. |
| `onDisplayModeChange` | `(mode: PaneDisplayMode) => void` | `undefined` | Called when the pane toggle changes explicit expanded/compact mode. |
| `isPaneOpen`          | `boolean`                      | `undefined` | Controls whether the minimal overlay pane is open. |
| `defaultPaneOpen`     | `boolean`                      | `false` | Initial uncontrolled minimal overlay open state. |
| `onPaneOpenChange`    | `(open: boolean) => void`      | `undefined` | Called when the minimal overlay opens or closes. |
| `expandedWidth`       | `number`                       | `316` | Expanded pane width in pixels. |
| `compactWidth`        | `number`                       | `62` | Compact rail width in pixels. |
| `expandedBreakpoint`  | `number`                       | `1008` | Auto mode width at which the pane resolves to expanded. |
| `compactBreakpoint`   | `number`                       | `640` | Auto mode width at which the pane resolves to compact instead of minimal. |
| `collapsed`           | `boolean`                      | `undefined` | Deprecated compatibility field. Use `displayMode`. |
| `defaultCollapsed`    | `boolean`                      | `undefined` | Deprecated compatibility field. Use `defaultDisplayMode`. |
| `onCollapsedChange`   | `(collapsed: boolean) => void` | `undefined` | Deprecated compatibility callback. Use `onDisplayModeChange`. |

### AppPageProps

| Prop               | Type            | Default     | Description                                       |
| ------------------ | --------------- | ----------- | ------------------------------------------------- |
| `title`            | `ReactNode`     | `undefined` | Page title rendered in the header.                |
| `description`      | `ReactNode`     | `undefined` | Supporting text rendered below the title.         |
| `actions`          | `ReactNode`     | `undefined` | Page-level actions rendered on the top right.     |
| `children`         | `ReactNode`     | `undefined` | Page content rendered below the header.           |
| `sidePane`         | `ReactNode`     | `undefined` | Optional right-side contextual pane.              |
| `layout`           | `'flow' \| 'fill'` | `'flow'` | Uses natural page flow or fills a constrained parent height. |
| `animated`         | `boolean`       | `true`      | Enables the subtle fade-and-rise enter animation. |
| `className`        | `string`        | `undefined` | Additional class name for the root element.       |
| `style`            | `CSSProperties` | `undefined` | Inline styles for the root element.               |
| `contentClassName` | `string`        | `undefined` | Additional class name for the content element.    |
| `contentStyle`     | `CSSProperties` | `undefined` | Inline styles for the content element.            |

### AppSettingsGroupProps

| Prop          | Type            | Default     | Description                                  |
| ------------- | --------------- | ----------- | -------------------------------------------- |
| `title`       | `ReactNode`     | `undefined` | Setting group title.                         |
| `description` | `ReactNode`     | `undefined` | Supporting text displayed above the surface. |
| `children`    | `ReactNode`     | Required    | Setting rows or other group content.         |
| `className`   | `string`        | `undefined` | Additional class name for the root section.  |
| `style`       | `CSSProperties` | `undefined` | Inline styles for the root section.          |

### AppSettingsRowProps

| Prop          | Type            | Default     | Description                                       |
| ------------- | --------------- | ----------- | ------------------------------------------------- |
| `title`       | `ReactNode`     | Required    | Setting title.                                    |
| `description` | `ReactNode`     | `undefined` | Optional supporting text.                         |
| `icon`        | `ReactNode`     | `undefined` | Optional decorative icon.                         |
| `control`     | `ReactNode`     | `undefined` | Right-side control or display content.            |
| `disabled`    | `boolean`       | `false`     | Applies disabled row styling and `aria-disabled`. |
| `className`   | `string`        | `undefined` | Additional class name for the row.                |
| `style`       | `CSSProperties` | `undefined` | Inline styles for the row.                        |

### AppToolbarProps

| Prop        | Type        | Default     | Description                                      |
| ----------- | ----------- | ----------- | ------------------------------------------------ |
| `appearance` | `'surface' \| 'flat'` | `'surface'` | Adds a lightweight surface or stays transparent inside an existing surface. |
| `start`     | `ReactNode` | `undefined` | Left region for search and filtering controls.   |
| `status`    | `ReactNode` | `undefined` | Passive information such as counts or state.     |
| `end`       | `ReactNode` | `undefined` | Right region for page tool actions.              |
| `children`  | `ReactNode` | `undefined` | Custom content that overrides the named regions. |
| `className` | `string`    | `undefined` | Additional class name for the toolbar.           |

### AppSidePaneProps

| Prop            | Type                       | Default | Description |
| --------------- | -------------------------- | ------- | ----------- |
| `open`          | `boolean`                  | Required | Controls whether the pane is visible. |
| `title`         | `ReactNode`                | `undefined` | Header title. |
| `children`      | `ReactNode`                | Required | Scrollable pane body content. |
| `width`         | `number`                   | `undefined` | Controlled pane width in pixels. |
| `defaultWidth`  | `number`                   | `380` | Uncontrolled initial width. |
| `minWidth`      | `number`                   | `320` | Minimum width in pixels. |
| `maxWidth`      | `number`                   | `560` | Maximum width before the 55% page constraint. |
| `resizable`     | `boolean`                  | `false` | Enables left-edge pointer resizing. |
| `onWidthChange` | `(width: number) => void`  | `undefined` | Called when the user resizes the pane. |
| `onClose`       | `() => void`               | `undefined` | Shows a close button and handles close clicks. |
| `footer`        | `ReactNode`                | `undefined` | Fixed footer below the scrollable body. |
| `className`     | `string`                   | `undefined` | Additional class name for the root element. |
| `style`         | `CSSProperties`            | `undefined` | Inline styles for the root element. |

### AppRailProps

| Prop                 | Type                           | Default     | Description                                                |
| -------------------- | ------------------------------ | ----------- | ---------------------------------------------------------- |
| `value`              | `string`                       | `undefined` | The active item key.                                       |
| `items`              | `RailEntry[]`                  | Required    | Main rail entries.                                         |
| `footerItems`        | `RailItem[]`                   | `[]`        | Items pinned to the bottom of the rail.                    |
| `onChange`           | `(key: string) => void`        | `undefined` | Called when a navigation item is clicked.                  |
| `collapsed`          | `boolean`                      | `undefined` | Controls the collapsed state when provided.                |
| `collapseBreakpoint` | `number`                       | `700`       | Viewport width below which the rail auto-collapses.        |
| `onCollapsedChange`  | `(collapsed: boolean) => void` | `undefined` | Called when the uncontrolled auto-collapsed state changes. |
| `className`          | `string`                       | `undefined` | Additional class name for the root element.                |
| `style`              | `CSSProperties`                | `undefined` | Inline styles for the root element.                        |

### AppTitleBarProps

| Prop               | Type            | Default     | Description                                            |
| ------------------ | --------------- | ----------- | ------------------------------------------------------ |
| `leading`          | `ReactNode`     | `undefined` | Replaces the built-in icon and title region.           |
| `title`            | `ReactNode`     | `undefined` | App title content.                                     |
| `icon`             | `ReactNode`     | `undefined` | App icon content.                                      |
| `center`           | `ReactNode`     | `undefined` | Content geometrically centered in the full title bar.  |
| `actions`          | `ReactNode`     | `undefined` | Custom controls rendered before the window buttons.    |
| `onMinimize`       | `() => void`    | `undefined` | Called when the minimize button is clicked.            |
| `maximized`        | `boolean`       | `false`     | Switches the maximize button into its restore state.   |
| `onToggleMaximize` | `() => void`    | `undefined` | Called when the maximize or restore button is clicked. |
| `onClose`          | `() => void`    | `undefined` | Called when the close button is clicked.               |
| `showMinimize`     | `boolean`       | `true`      | Shows the minimize button.                             |
| `showMaximize`     | `boolean`       | `true`      | Shows the maximize button.                             |
| `showClose`        | `boolean`       | `true`      | Shows the close button.                                |
| `className`        | `string`        | `undefined` | Additional class name for the root element.            |
| `style`            | `CSSProperties` | `undefined` | Inline styles for the root element.                    |

## Types

```tsx
import type { CSSProperties, ReactNode } from 'react'

export type AppTheme = 'system' | 'light' | 'dark'
export type PaneDisplayMode = 'expanded' | 'compact' | 'minimal' | 'auto'

export type RailLinkItem = {
  type?: 'item'
  key: string
  label: string
  icon?: ReactNode
  badge?: ReactNode
  badgeAriaLabel?: string
  disabled?: boolean
}

export type RailItem = RailLinkItem

export type RailSubmenu = {
  type: 'submenu'
  key: string
  label: string
  icon?: ReactNode
  badge?: ReactNode
  badgeAriaLabel?: string
  disabled?: boolean
  children: RailLinkItem[]
}

export type RailGroup = {
  type: 'group'
  label: string
}

export type RailEntry = RailLinkItem | RailSubmenu | RailGroup
```

```tsx
export interface AppShellProps {
  theme?: AppTheme
  themePreset?: AppThemePreset
  themeTokens?: AppThemeTokens
  title?: ReactNode
  icon?: ReactNode
  sidebar?: AppShellSidebarOptions
  sidebarHeader?: ReactNode
  titleBar?: ReactNode
  rail?: ReactNode
  children?: ReactNode
  className?: string
  style?: CSSProperties
  contentClassName?: string
  contentStyle?: CSSProperties
}

export interface AppShellSidebarOptions {
  collapsible?: boolean
  displayMode?: PaneDisplayMode
  defaultDisplayMode?: PaneDisplayMode
  onDisplayModeChange?: (mode: PaneDisplayMode) => void
  isPaneOpen?: boolean
  defaultPaneOpen?: boolean
  onPaneOpenChange?: (open: boolean) => void
  expandedBreakpoint?: number
  compactBreakpoint?: number
  /**
   * @deprecated Use displayMode instead.
   */
  collapsed?: boolean
  /**
   * @deprecated Use defaultDisplayMode instead.
   */
  defaultCollapsed?: boolean
  /**
   * @deprecated Use onDisplayModeChange instead.
   */
  onCollapsedChange?: (collapsed: boolean) => void
  expandedWidth?: number
  compactWidth?: number
}
```

```tsx
export interface AppPageProps {
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children?: ReactNode
  layout?: 'flow' | 'fill'
  animated?: boolean
  className?: string
  style?: CSSProperties
  contentClassName?: string
  contentStyle?: CSSProperties
}
```

```tsx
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
}
```
