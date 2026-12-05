# Durable job boundary

Enquiry email jobs are embedded in the accepted MongoDB enquiry record. The insert durably stores the request and both outbox jobs together, even on standalone MongoDB, so an email outage does not lose enquiries.

Workers claim due jobs atomically with a two-minute lease and send with a stable provider idempotency key. Network/429/5xx failures retry with bounded backoff. Automatic retries stop at six attempts or a 23-hour uncertainty window; expired idempotency windows require provider reconciliation, rather than starting a new send blindly. Recipient allowlists apply before every development/staging delivery.

`npm run email:work` runs one bounded batch. `EMAIL_WORKER_ENABLED=true` enables periodic database polling in the server only when delivery is enabled. The timer is a polling trigger, not the durable job state. Multi-worker and restarted-worker safety comes from MongoDB leases and provider idempotency. Default development delivery and worker are disabled.

Signed Resend webhook events are verified from raw request bytes and stored idempotently without event contact/message payloads. Events arriving before provider IDs are attached are reconciled after send acceptance. Delivered/bounced/complained states cannot regress on a late sent event.

Scheduling publication, cache/search invalidation, monitoring/alerting, media cleanup and standalone worker deployment remain separate release work. See docs/phase-8/HANDOVER.md.
