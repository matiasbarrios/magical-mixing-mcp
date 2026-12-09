# Contributing

Thanks for your interest in Magical Mixing MCP. This project is an **MCP server** that lets an AI agent set up digital mixers. Communication with the desk is [magical-mixers](https://github.com/matiasbarrios/magical-mixers); this project only exposes it as tools.

The software is provided **as-is**, without warranty or support. Maintainers may not respond quickly.

## Before you code

1. Read the [README](README.md) — clone and virtual device.
2. Run the virtual X18 (`npm run x18`) and point the server at it.

### Layer rule of thumb

| Change | Start in |
|--------|----------|
| Wrong or missing OSC, desk value or model | [magical-mixers](https://github.com/matiasbarrios/magical-mixers), not here |
| A tool or read that belongs to one feature | `src/device/<feature>/`, named as in magical-mixers' `definition.json` |
| Writing any parameter: preview, apply, line format | `src/device/setup/` |
| Reading any parameter, and what can be written | `src/device/parameters/` |
| Snapshots and comparing them | `src/device/snapshot/` |
| Tracing a signal across features | `src/device/signal/` |
| The prompt and the glossary resource | `src/guide/` |
| Search and connect | `src/connection/` |
| Server startup and transport | `src/index.js` |
| The Claude Desktop extension | `manifest.json`, `scripts/bundle.js` |

## Tests

Run before opening a PR:

```bash
npm run lint
```

Exercise your change with an MCP client against the virtual X18.

## Pull requests

- Keep PRs focused — one concern per PR when possible.
- Describe **what** changed and **why**.
- Note how you tested (virtual X18, real desk model, MCP client).

## License

By contributing, you agree that your contributions will be licensed under the [Apache License 2.0](LICENSE).
