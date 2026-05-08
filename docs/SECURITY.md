# Security

CrewBeeFlow uses local-first safe defaults.

- OpenCode should default to loopback.
- Secrets must not be written to the state store.
- `.env` content and API keys should be denied or redacted by default.
- Read-only roles must not receive write permissions.
