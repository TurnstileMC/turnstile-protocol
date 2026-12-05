# turnstile-protocol

Wire contracts for TurnstileMC: JSON Schemas and golden fixtures shared by every implementation,
whatever its language (Java plugins, Quarkus audio server, Rust launcher, TypeScript web client). The
fixtures are the contract. Each consumer runs them in its own CI against a **pinned tag** of this repo.

## Layout

| Path | Contents |
|---|---|
| `schemas/envelope.schema.json` | Envelope around every Redis Pub/Sub message (`tmc:v1:ps:<topic>`) |
| `schemas/node/*.schema.json` | Payload schemas for the `node.*` topics |
| `topics.json` | Topic → payload `type` and schema mapping |
| `fixtures/<topic>/valid.jsonl` | Canonical messages: must decode, and re-encode to the same JSON tree |
| `fixtures/<topic>/forward-compat.jsonl` | Messages with unknown properties or a newer `schemaVersion`: must decode |
| `fixtures/<topic>/invalid.jsonl` | Must be rejected (dropped with a warning, never crash the consumer) |

Each fixture line is `{"case": "<description>", "envelope": { ... }}`.

## Canonical encoding

- Instants are ISO-8601 UTC strings (`2026-12-04T12:00:00Z`, up to nanosecond precision).
- Node ids are bare strings matching `^[a-z0-9][a-z0-9-]{0,31}$`; UUIDs are lowercase strings.
- `schemaVersion` and `seq` are JSON integers.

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
