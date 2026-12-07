# Merit Admin Implementation Audit

## Current architecture

- Frontend: React, Vite, and TypeScript.
- Styling: Tailwind CSS 3.4 with local design tokens in `tailwind.config.ts` and `src/styles.css`.
- Authentication: Supabase Auth browser client in `src/lib/supabase.ts`.
- Current auth flow: email/password sign-in, persisted Supabase session, auth-state listener, sign-out.
- UI animation: AOS, initialized after the application mounts.
- Repository: separate admin Git repository; no migration history in this repository.

## Current routes and navigation

- Overview
- Unified inbox
- Quotes
- Site content
- Campaigns
- Account settings
- Workspace settings

Navigation currently uses client-side route state rather than a URL router. The next routing pass must preserve direct access and browser refresh behavior before production launch.

## Current data and integrations

- Supabase client configuration exists and reads public browser credentials.
- Supabase Auth is connected.
- Business pages currently use local fixture data for threads, queue totals, quotes, campaigns, and content records.
- No verified live reads or writes for inbox, customers, quotes, projects, invoices, tasks, reports, or campaign content are currently implemented in this repository.
- No service-role key is present in the browser project.

## Reusable components already present

- Brand/logo component.
- Workspace heading/action layout.
- Navigation item.
- Campaign preview card.
- Notification and profile overlays.
- Shared cards, fields, buttons, status colours, and overlay styles.
- Authenticated workspace shell.

## Functionality that must not break

- Supabase email/password authentication.
- Session restoration on refresh.
- Auth-state changes and sign-out.
- Light/dark mode.
- Mobile sidebar and overlay dismissal.
- Existing page navigation.
- Production typecheck and Vite build.

## Known gaps

1. Most displayed operational data is fixture data and must not be presented as authoritative production data.
2. The application has no live inbox, customer, quote, campaign, project, invoice, task, or report repositories yet.
3. The client-side route state needs URL-backed routing before deployment.
4. Loading, error, empty, and pagination states need to be implemented per module.
5. Supabase RLS and admin-profile authorization need to be verified against the deployed project.
6. Screenshots have been verified for the authentication page; every module still requires desktop, tablet, and mobile visual QA.

## Build order

Overview → Unified Inbox → Customers → Quotes → Projects → Invoices & Payments → Site Content → Campaigns → Tasks & Follow-ups → Reports → Account Settings → Workspace Settings.
