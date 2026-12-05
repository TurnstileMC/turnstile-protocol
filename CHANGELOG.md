# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). The protocol MAJOR equals the `v1` in
Redis key and channel names (`tmc:v1:`).

## [0.1.0] - 2026-12-05

### Added
- `schemas/envelope.schema.json` (JSON Schema 2020-12) for the Redis message envelope.
- `node.lifecycle` topic: `schemas/node/heartbeat.schema.json` and fixtures.
- `node.control` topic: `schemas/node/command.schema.json` and fixtures.
- Golden `valid`, `forward-compat` and `invalid` fixture sets plus `npm run validate`, including
  envelopes missing `seq`/`schemaVersion` or carrying non-integer values.
