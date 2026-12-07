# Merit Admin Design System Proposal

## Design intent

Premium creative-agency SaaS: warm, quiet, information-dense, and operational. The system uses restrained coral for action and attention, charcoal for navigation and primary structure, warm off-white page surfaces, and white content surfaces.

## Tokens

### Colour

- Page background: warm off-white `#f7f5f2`.
- Content surface: warm white `#fffdfa`.
- Primary accent: coral `#e56b5d`.
- Primary hover: deep coral `#d9584b`.
- Structure: charcoal `#29333d` and deep charcoal `#131a20`.
- Body text: slate charcoal; supporting text: muted slate.
- Status colours are semantic only: green for success, amber for attention, red for failure, blue for informational state.

### Typography

- Body: Plus Jakarta Sans.
- Display and page titles: Poppins.
- Page titles: restrained 28–34px, not oversized hero typography.
- Metadata: 11–13px with controlled uppercase tracking.
- Body copy: 14–16px with readable line height.

### Shape and elevation

- Small controls: 8px radius.
- Cards and panels: 16px radius.
- Avoid fully rounded containers except avatars, status dots, and compact pills.
- Borders are subtle and preferred over heavy shadows.
- Shadows are shallow and used to establish hierarchy, not decoration.

### Component rules

- Sidebar: persistent on desktop, drawer on mobile, grouped by operational purpose.
- Header: compact, contextual, and action-oriented.
- Cards: used for distinct information groups only; do not turn every section into a card.
- Tables: sortable headers, compact rows, clear status, pagination, and mobile overflow strategy.
- Filters: top toolbar on list pages with search, status, date, and contextual actions.
- Buttons: primary coral, secondary outlined, quiet text action, destructive red.
- Overlays: anchored to their trigger, dismissible by outside click and Escape, with the page layer visually de-emphasised.
- Charts: only render when backed by real query data; show an intentional empty state otherwise.

## Module composition

- Overview: operational KPIs, live work queues, trend visualisation, and recent activity.
- Inbox: filter toolbar, thread list, conversation workspace, customer context, and reply composer.
- Customers: searchable directory, customer profile, linked threads, quotes, projects, and activity.
- Quotes: pipeline board/table, filters, quote details, immutable request snapshot, and proposal actions.
- Projects: delivery status, milestones, assignments, deadlines, and activity.
- Invoices: invoice table, payment state, totals, and authoritative payment confirmation only.
- Campaigns: campaign list, preview, scheduling, validation, publish, pause, and rollback.
- Reports: data-backed charts and tables with date range and export controls.
- Settings: structured forms with validation, save feedback, and permission-aware sections.

## Quality gates

Every module must have real data boundaries, loading/error/empty/success states, responsive layouts at 1440px, 1280px, 768px, and 390px, keyboard-accessible controls, and no buttons without a defined action.
