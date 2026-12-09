# Project rules

## Scope

An MCP server over stdio that sets up a desk before the show and saves the result as a scene on the desk. It does not mix live.

## Layers

`src/device/` follows the driver's `device/` in magical-mixers: one folder per feature, named as in
`definition.json`, holding the tools and reads of that feature. A file there holds one tool, with its
logic. Each folder's `index.js` registers its tools, and `src/device/index.js` registers the folders.

| Folder | What lives there |
|--------|------------------|
| `src/connection/` | Search, connect, and the connected device every tool reads |
| `src/device/describe.js` | The whole desk at once |
| `src/device/parameters/` | Any parameter by path: what can be written, and reading values |
| `src/device/setup/` | Writing any parameter by path: preview, plans, apply, the line format |
| `src/device/snapshot/` | Reading every parameter at once, and comparing two such reads |
| `src/device/signal/` | Following a signal across features: Source, Bus, sends, Patchbay, Output |
| `src/device/<feature>/` | What only that feature has: a summary, a detailed read, an action |
| `src/guide/` | The prompt and the glossary resource |
| `src/helpers/` | Reading the driver's has, read and get once; labels; the tools scenes and snippets share |
| `magical-mixers` (npm) | Every OSC address, scale and model fact |

A feature gets a folder only when it has something of its own. Writing a value is never its own:
every parameter the driver can write is already a path `setup` takes, so no tool is made per parameter.

A wrong or missing desk value is fixed in magical-mixers and published, never patched here.

A tool added, renamed or removed goes in `manifest.json` too: the Claude Desktop extension lists
its tools from there.

## stdout

stdout carries the MCP protocol. Nothing else writes there: logs go to stderr.

## Comments

Default to no comment. Add one only when removing it would let someone make a wrong change.

Keep:
- Protocol or hardware facts the code cannot show.
- Traps: why the obvious refactor is wrong.

Never write:
- What the name or the next line already says.
- History: what it used to do, a bug that was fixed, a stage of the work.
- The reasoning behind a settled decision.

Keep the ones you write short: one or two lines, no prose around the fact.
