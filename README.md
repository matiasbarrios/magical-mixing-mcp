# Magical Mixing MCP

[![npm version](https://img.shields.io/npm/v/magical-mixing-mcp)](https://www.npmjs.com/package/magical-mixing-mcp)

Magical Mixing MCP lets an AI agent work with a Behringer or Midas X Air or X32 digital mixer. It takes on the tasks that take too many clicks and taps, like setting up the next gig's scene or show, and it can set everything up from a rider. It is also useful for analyzing the current setup and finding problems.

It is built on [magical-mixers](https://www.npmjs.com/package/magical-mixers), the communication engine of [Magical Mixing Console](https://github.com/matiasbarrios/magical-mixing-console).

Built with ❤️ by Matías Barrios in Piriápolis, Uruguay 🇺🇾.


## What it does

The agent names and colors the channels, patches their sources and sets gain, phantom power, low cut, gate, compressor and equalizer. It builds the monitor mixes with their sends, taps, levels and pans, groups channels in DCAs and mute groups, loads and sets the FX, and patches the outputs. Then it traces where each signal goes, from the input to the outputs, and saves the result as a scene on the desk.

It shows every change before writing it and reads each one back after. It asks before it writes over, loads or erases a scene or a snippet, fires a cue, or resets the desk's settings.


## Supported mixers

* Behringer X Air series (XR12, XR16, XR18, X18).
* Midas M Air series (MR12, MR18).
* Behringer X32 series and Midas M32 series.

The computer running the agent must be on the same network as the desk, and still reach the internet, which the agent needs.


## Install

### Claude Desktop

1. Download `magical-mixing-mcp.mcpb` from the latest [release](https://github.com/matiasbarrios/magical-mixing-mcp/releases).
2. Double-click it, or drag it into the Claude window, and click Install.

The first time each tool runs, Claude asks for your permission. Choose *Always allow* and it stops asking.

### Claude Code

Needs [Node.js](https://nodejs.org) 18 or later.

macOS and Linux:

```bash
claude mcp add magical-mixing -- npx -y magical-mixing-mcp@latest
```

Windows:

```bash
claude mcp add magical-mixing -- cmd /c npx -y magical-mixing-mcp@latest
```

### Codex CLI

```bash
codex mcp add magical-mixing -- npx -y magical-mixing-mcp@latest
```

### Other agents

Any MCP client that runs local servers over stdio can use it. Most take a JSON entry like this one:

```json
{
  "mcpServers": {
    "magical-mixing": {
      "command": "npx",
      "args": ["-y", "magical-mixing-mcp@latest"]
    }
  }
}
```

On Windows, use `"command": "cmd"` and put `"/c", "npx"` at the start of `args`.

### Network permissions

The server finds desks by asking on the local network, so the first search may need your permission:

- **macOS** asks whether the app running the agent (Claude, or your terminal) may find devices on your local network. Allow it, or later turn it on in System Settings → Privacy & Security → Local Network.
- **Windows** may ask whether to allow it on the network. Allow it on private networks.


## Use it

Ask in your own words. A typical session:

1. **Connect.** "Find my mixer" searches the network; "connect to 192.168.1.50" goes straight to it.
2. **Set up.** Paste the rider, give the path to it, or describe the show. In Claude, the `setup_from_rider` prompt walks the agent through it the way a sound engineer would.
3. **Review and confirm.** The agent checks the whole list against the desk first and tells you what would change. Nothing is written until you say so.
4. **Check.** It traces the important paths, such as each vocal to its wedge and to the main bus, and tells you what came back different.
5. **Save.** It saves the desk as a scene, and asks first if the slot already holds one.

A few things worth asking for:

- "Take a snapshot, load scene 5, and tell me what changed." Snapshots compare the desk before and after anything.
- "Why can't I hear the keys in the drummer's wedge?" The trace says where the signal stops: a mute, a group, a send turned down, an output that takes another bus.
- "What does scene 2 leave alone when I load it?"
- "Find equalization problems across all buses and recommend improvements."
- "Prepare the desk for an indie rock band with two electric guitars and one singer."


## Tools

| Tool | What it does |
|------|--------------|
| `desks_search` | Lists the mixers that answer on the local network |
| `desk_connect` | Connects to a mixer by IP |
| `desk_describe` | Buses, inputs, DCAs, mute groups, outputs, FX, scene and snippet slots, card, AES50 ports and options |
| `parameters_list` | Every parameter the desk can write, as a path and the ids it takes |
| `values_get` | Reads parameters by path and says what each one takes |
| `setup_preview` | Checks a list of changes, given as lines, a file or objects, and keeps it as a plan. Answers with one line per value that would change, and warns when a value is written twice |
| `setup_apply` | Writes a plan by its id, options first, and reads every change back |
| `desk_snapshot` | Reads every parameter the desk can write and keeps it under a name |
| `desk_compare` | What differs between a snapshot and the desk now, or another snapshot, as lines that undo it |
| `bus_get` | One bus in detail, with its sends |
| `signal_trace` | Follows a bus from its input to the outputs, through mutes, groups and sends, and says where the signal stops |
| `fx_get` | One FX: the type loaded, its parameters and the types it can load |
| `scene_save`, `snippet_save` | Saves the desk in a slot. A slot that holds one is written over only once the user confirms it |
| `scene_load`, `snippet_load` | Recalls a slot, once the user confirms it |
| `scene_erase`, `snippet_erase` | Erases a slot, once the user confirms it |
| `scene_scope`, `snippet_scope` | What a slot changes when recalled, and what it leaves alone |
| `show_get` | The show: its name, where GO stands, the cues and its scope |
| `show_cue` | Fires a cue, once the user confirms it |
| `configuration_get` | The desk's own settings, by category |
| `configuration_reset` | Puts the desk's settings back to factory values, once the user confirms it, and lists what changed |
| `patchbay_get` | One section of the patchbay: the points, what enters each channel's source, or what each output takes |
| `talkback_get` | The talkback: microphone, and each path's switch, level and buses |
| `automix_get` | The automix groups and the channels in each |

Writing any value, from a bus name to a cue or a scene's scope, goes through `setup_preview` and `setup_apply`.

The server also offers the `setup_from_rider` prompt and the glossary of the words its tools use, as the resource `magical-mixing://glossary`.

### Changes

One change per line: the path, the ids it takes, `=` and the value.

```text
bus.name 0 = "Kick"
input.phantom 2 = true
bus.to.level 9 24 = -10
bus.to.tap 9 24 = "Pre equalizer"
```

For a long setup, the agent writes the lines to a file and passes its path to `setup_preview`.


## Development

### Clone and install
```bash
git clone https://github.com/matiasbarrios/magical-mixing-mcp.git
cd magical-mixing-mcp
npm install
```

### Virtual device

If you don't own a supported digital mixer, you can run a virtual one:

```bash
npm run x18   # X Air, listens on 127.0.0.1:10024
npm run x32   # X32, listens on 127.0.0.1:10023
```

Then ask the agent to connect to `127.0.0.1`, port 10024 or 10023.

### Claude Desktop extension

```bash
npm run bundle
```

Builds `magical-mixing-mcp.mcpb` with the server and its dependencies, ready to attach to a release.


## Contributing

See **[CONTRIBUTING.md](CONTRIBUTING.md)** for setup and PR notes. This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).

## License

Apache License 2.0 — see [LICENSE](LICENSE).
