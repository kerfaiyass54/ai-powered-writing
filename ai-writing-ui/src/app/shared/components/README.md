# Shared UI components

All components in this directory are standalone Angular components. They expose configurable signal inputs and output events so consuming features can own application-specific behavior.

## Import

Import directly from a component file, or use the barrel:

```ts
import { SubmitButton, PaginatedTable } from './shared/components';
```

## Component contracts

- **CancelButton** — label, type, variant, size, icon, disabled/loading and width/shape inputs; emits `pressed` and `cancelled`.
- **SubmitButton** — label/loading text, type, variant, size, icon and disabled/loading inputs; emits `pressed` and `submitted`.
- **ChartsTypes** — configurable chart options, selected value, multi-select and max-height; emits selected type and selection array.
- **ChartPreview** — Chart.js-powered canvas preview with responsive rendering, built-in controllers/elements, animation, legends, tooltips, grid toggles and PNG export. Supports bar, line, area, pie, doughnut, radar, polar area, scatter, bubble and mixed chart examples. Pass native `chartData`, `chartOptions` and `plugins` inputs to use the full Chart.js configuration and plugin APIs.
- **DetailsPanel** — title/subtitle, detail rows, collapsible state, visual variant and max-height; supports projected content.
- **DetailsUser** — user identity, avatar, status, bio and detail rows; emits profile click and supports projected content.
- **DialogConfirm** — native modal dialog with open state, copy, button labels, tone, busy state and backdrop behavior; emits confirm/cancel/open-state events.
- **DialogGeneral** — native modal dialog with open state, configurable ID, title/subtitle, responsive size and close behavior; supports projected body and `[dialog-actions]` content.
- **LoadingMovement** — spinner/dots/bars/pulse variants, size, progress, overlay and cancel affordance.
- **NavbarUser** — user identity, avatar, role badge, online/away/offline indicator, accessible menu trigger and configurable SVG-icon menu actions; emits selected menu item IDs.
- **PaginatedTable** — columns, rows, page state, loading, row selection and max-height; emits page, sort, row and selection events. Pagination and sorting are controlled by the parent.
- **Progress** — value/max, label, size, variant, striped and indeterminate modes.

## Bootstrap and native dialogs

Bootstrap 5.3.3 styles are loaded from jsDelivr in `src/index.html`. The dialogs use the browser's native `<dialog>` element and `showModal()` for modal focus and Escape handling. The delegated handler in `src/main.ts` supports the requested `data-bs-toggle="dialog"` and `data-bs-dismiss="dialog"` attributes; these two attribute values are project-specific and are not built-in Bootstrap modal plugin options.

Example trigger:

```html
<button
  type="button"
  class="btn-solid theme-primary"
  data-bs-toggle="dialog"
  data-bs-target="#exampleDialogDark"
>
  Open dark dialog
</button>
```

## Motion and interaction

Every shared Angular component host now gets a consistent entrance animation when it is mounted, including after route/view changes. The shared entrance uses a subtle fade, upward movement, and slight de-blur/scale settle; individual components add their own contextual motion for details, chart options, progress, loading, menus and actions. Motion respects the operating system's `prefers-reduced-motion` setting, which disables the entrance and decorative animations.

## Lists and responsiveness

Scrollable option/detail/table regions use bounded heights and `overflow: auto` so long content does not expand the page indefinitely. Components use fluid widths, mobile layout adjustments, visible keyboard focus styles and reduced-motion fallbacks.

## Event handling

Outputs are intentionally generic. A component emits an event or action identifier; the consuming feature decides whether that means navigation, a service call, saving data, opening another view, or something else. Components do not assume application routes or business services.

## Showcase route

The interactive component gallery is available at `/components` (the empty route redirects there). It demonstrates the shared controls, dialogs, tables, user details, progress/loading states and the Chart.js preview.
