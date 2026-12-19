# Shared UI components

Standalone Angular components for reuse across feature areas. Import the component class directly or use `src/app/shared/index.ts`.

## Components

- `AwButton` / `aw-button`: native button semantics, configurable type/name/value/form attributes, disabled/loading states, and an `action` output.
- `AwInput` / `aw-input`: configurable input type, id/name/value, placeholder, autocomplete, input mode, validation, min/max/step, lengths, pattern, accept/multiple, accessibility labels and descriptions. Emits input value, input, change, blur, and focus events.
- `AwCard` / `aw-card`: content projection slots for eyebrow, title, description, actions, body, and footer.
- `AwScrollList` / `aw-scroll-list`: projected list content with configurable max-height, vertical scrolling, horizontal scrolling, and ARIA role.
- `AwModal` / `aw-modal`: projected dialog content and actions, open/title/description inputs, and close output (Escape and backdrop included).

Inputs configure presentation and native attributes; outputs let consuming features provide any business action they need. Components do not hard-code application API calls.

## Example

```ts
import { AwButton, AwInput, AwCard, AwScrollList, AwModal } from './shared';

@Component({
  standalone: true,
  imports: [AwButton, AwInput, AwCard, AwScrollList, AwModal],
  // ...
})
export class FeaturePanel {
  // Bind (action), (inputValue), (change), and (close) to feature methods.
}
```

All components are responsive, keyboard-conscious, and honor `prefers-reduced-motion`. Theme tokens such as `--aw-accent`, `--aw-accent-2`, `--aw-surface`, `--aw-text`, and `--aw-border` can be overridden by the consuming application.
