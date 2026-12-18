# SwiftBoxies mailbox lifecycle

## Receiving addresses and inbox sessions

One address can have multiple independent sessions. Get Email reuses the
browser's valid session for that address or opens a new one. Before it runs,
an address restored from a pre-session release is only a form suggestion;
the old credential does not authorize reads. The browser stores fresh session
credentials, never email content. Public reads use the `X-Inbox-Token` header.

A session shows mail received strictly after it opens and before it expires.
The backend records reception before request-body parsing, independently of
sender headers. If two sessions overlap, both can see newly received mail.
Do not use disposable addresses for sensitive accounts. Renew extends an
active session without resetting its start; reopening an expired one creates
a new window. Delete closes only the active browser session.

## Inbound and cleanup

Known addresses still receive mail when there are no sessions. Unknown
addresses are ignored. Admins can view archived mail independent of public
sessions. The per-address count quota can prune mail before the configured
retention period.

Automatic cleanup uses the enable switch and interval in Admin Settings.
`CLEANUP_INTERVAL_SECONDS` is the initial default; workers check the stored
schedule every 15 seconds. Operations can run the same cleanup manually
even while automatic cleanup is disabled. Each run deletes up to 5,000 expired
sessions and 5,000 retained messages past the configured age in batches.
Backlogs may take multiple runs. Cleanup never deletes receiving addresses.
Permanent deletion is a separate admin action and stops delivery until the
address is recreated. Session expiry is enforced even if cleanup is disabled.

## Rollout

1. Back up the database. Apply `20261218000000_add_inbox_sessions` using
   `npm run db:migrate` from `backend/` before starting the new backend.
2. Deploy the backend and frontend together during a short maintenance window.
   Ensure no old backend process remains: old code can still expose mail by
   address and purge inactive addresses. Invalidate stale frontend HTML/assets
   as appropriate. The Cloudflare Worker contract is unchanged.
3. The migration creates no sessions and does not move or delete existing mail.
   Address-level expiry columns and the legacy `MailboxAccess` table are kept
   but are not used for public access. The former inactive-address retention
   setting is ignored. Reopen an address to start a fresh session.
4. Verify with two separate browser profiles using a test address. Send one
   non-sensitive message before opening the second session, and another after
   both are open. Confirm that Delete closes only one session and that admin
   still sees archived mail.

Keep backend host clocks synchronized. In a multi-process deployment, live
events are local to each process; periodic inbox polling still discovers mail
when the browser and inbound webhook are connected to different processes.
