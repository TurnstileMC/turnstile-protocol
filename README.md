# turnstile-protocol

Wire contracts for TurnstileMC: JSON Schemas and golden fixtures shared by every implementation,
whatever its language (Java plugins, Quarkus audio server, Rust launcher, TypeScript web client). The
fixtures are the contract. Each consumer runs them in its own CI against a **pinned tag** of this repo.

## Layout

| Path | Contents |
|---|---|
| `schemas/envelope.schema.json` | Envelope around every Redis Pub/Sub message (`tmc:v1:ps:<topic>`) |
| `schemas/node/*.schema.json` | Payload schemas for the `node.*` topics |
| `schemas/economy/*.schema.json` | Payload schemas for the `economy.*` topics |
| `topics.json` | Topic → envelope `type`, payload schema and delivery (`EPHEMERAL` or `DURABLE`) |
| `fixtures/<topic>/valid.jsonl` | Canonical messages: must decode, and re-encode to the same JSON tree |
| `fixtures/<topic>/forward-compat.jsonl` | Messages with unknown properties or a newer `schemaVersion`: must decode |
| `fixtures/<topic>/invalid.jsonl` | Must be rejected (dropped with a warning, never crash the consumer) |

Each fixture line is `{"case": "<description>", "envelope": { ... }}`.

## Transports

- **EPHEMERAL** topics: Redis Pub/Sub channel `tmc:v1:ps:<topic>`; the message is the envelope JSON.
  At most once.
- **DURABLE** topics: Redis Stream `tmc:v1:st:<topic>` (trimmed to about 100 000 entries and 14 days).
  Each entry has one field, `envelope`, holding the envelope JSON (whitespace and key order may differ
  from the canonical form). Each service reads through its own consumer group, named after the service
  (`backstage`, `dispatch`, ...), with one consumer per node. Delivery is at least once: consumers
  deduplicate on the envelope `id`.
- Entries no consumer could process are copied to `tmc:v1:st:<topic>:dead` with the extra fields
  `reason`, `sourceId` (original entry id) and `group`.
- Every topic has a `valid.jsonl` fixture set; `npm run validate` fails otherwise.

## Canonical encoding

- Instants are ISO-8601 UTC strings (`2026-12-04T12:00:00Z`, up to nanosecond precision).
- Node ids are bare strings matching `^[a-z0-9][a-z0-9-]{0,31}$`; UUIDs are lowercase strings.
- `schemaVersion` and `seq` are JSON integers. `seq` is monotonic per producer only and resets on
  restart; deduplicate on `id`.
- Ledger accounts are strings `guest:<uuid>` or `system:<code>`; amounts are integers in minor units.

## Compatibility rules

- Consumers **must ignore unknown properties**. Adding an optional property is a MINOR change.
- Adding an enum constant (for example a new `NodeState`) is **breaking** for older consumers, which reject
  the message. It needs a MAJOR bump, or rollout of all consumers before any producer emits the new value.
- Removing or renaming a property, or changing its type, is MAJOR.

## Validate

```sh
npm ci
npm run validate
```

TurnstileCore runs the same fixtures through its Jackson codec with
`./gradlew :common:test -PtmcProtocolDir=<path> -PtmcProtocolRequired=true`.

## Compatibility matrix

| turnstile-protocol | TurnstileCore |
|---|---|
| 0.1.x | 0.1.x |
| 0.2.x | 0.2.x |
