# Decision 001 - Browser-only storage

## Context
PackSmart needs to save packing items, packed states and the luggage weight limit between browser visits.
The project has no backend, user accounts or external APIs, so stored data must be managed by the browser.

## Options
- Browser localStorage.
- A backend with a server and database.
- Session-only state that is lost when the page closes.

## Decision
Use localStorage without a backend for the current project.
Save every valid add, edit, packed-state change, deletion and luggage-limit change.
On the first visit, save the four sample items and the default 20 kg limit.
Keep a valid empty list empty after a user intentionally deletes all items.
Recover corrupted or invalid stored data by replacing it with the sample data.

## Reason
LocalStorage is simple, free and suitable for
a small browser-based application.
No server, account or build system is required,
and the data remains available on later visits
from the same browser and origin.

## Risks and limitations
- Data is isolated to one browser profile and origin.
It does not synchronize across devices or browsers.
- Clearing browser data or private browsing settings can remove or prevent saving items.
- Browser storage can be unavailable, full or blocked by privacy settings.
- Users can inspect or modify localStorage, so it is not secure or trusted storage.
- Corruption or an older data format can make stored values invalid.
- LocalStorage is synchronous and is not suitable for large datasets or collaborative data.
- localStorage has no cross-device backups or recovery.

## Risks and trade-offs
The chosen approach keeps the project small and
requires no account or server setup, but it provides
no synchronization, security or guaranteed availability.
The app must validate stored data before use and
handle storage failures without corrupting the interface.

## What should move to a future backend
A future backend should own persistent data and
server-side validation, authentication and authorization,
cross-device synchronization, backups and audit records.
Packing items, the luggage limit and packed states should
be stored per authenticated user, while the browser keeps
only temporary cached state.
Input validation and business-rule enforcement should run
on the server as well as in the browser. This includes
name length, weight and quantity limits, weight totals,
status boundaries and packing progress.
The backend should also handle item IDs, shared or
collaborative lists if requested, account recovery,
server-side sample-data initialization and migration
of older data formats.