# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). The protocol MAJOR equals the `v1` in
Redis key and channel names (`tmc:v1:`).

## [Unreleased]

### Added
- `economy.transfer` durable topic: `schemas/economy/transfer.schema.json` and fixtures.
- `guest.presence` topic (JOINED, MOVED, LEFT): `schemas/guest/presence.schema.json` and fixtures; the
  location hash `tmc:v1:guest:<uuid>:loc` is described in the schema.
- Redis Streams transport for DURABLE topics (stream key, `envelope` field, consumer groups,
  dead-letter stream) documented in the README; `topics.json` records each topic's `delivery`.
- `npm run validate` fails when a topic has no `valid.jsonl`.
- Invalid fixtures for wrong JSON types (numbers as strings and the reverse) and out-of-range text
  fields; consumers must not coerce types.

### Changed
- `seq` is documented as per producer and reset on restart; consumers deduplicate on `id`.

## [0.1.0] - 2026-12-05

### Added
- `schemas/envelope.schema.json` (JSON Schema 2020-12) for the Redis message envelope.
- `node.lifecycle` topic: `schemas/node/heartbeat.schema.json` and fixtures.
- `node.control` topic: `schemas/node/command.schema.json` and fixtures.
- Golden `valid`, `forward-compat` and `invalid` fixture sets plus `npm run validate`, including
  envelopes missing `seq`/`schemaVersion` or carrying non-integer values.
