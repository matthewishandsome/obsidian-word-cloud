# Obsidian Word Cloud

An Obsidian community plugin that scans your entire vault and renders an interactive word cloud — the most frequent words appear largest, giving you an instant visual map of what your notes are actually about.

![Word Cloud Preview](preview.png)

## Features

- **Vault-wide scan** — reads every `.md` file, strips markdown syntax, counts word frequency
- **Smart filtering** — ~200 stop words removed (the, and, is, of…)
- **Clear visual hierarchy** — rank-based sizing so dominant words stand out dramatically
- **3-colour system** — white (high frequency) · blue (mid) · purple (low)
- **Zoom & pan** — scroll to zoom in, drag to pan, double-click to reset
- **Click any word** — instantly opens Obsidian search for that word across your vault
- **Refresh on demand** — rescan your vault anytime with one click
- **Retina/HiDPI sharp** — crisp rendering on MacBook and high-DPI screens
- **English words horizontal** — no rotated English text cluttering the view

## Installation

### From Community Plugins (recommended)

1. Open Obsidian Settings → Community Plugins
2. Disable Safe Mode
3. Browse and search for **"Word Cloud"**
4. Install and enable

### Manual

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](../../releases/latest)
2. Create a folder `.obsidian/plugins/obsidian-word-cloud/` in your vault
3. Copy the three files into it
4. Reload Obsidian and enable the plugin in Settings → Community Plugins

## Usage

- Click the **☁️ cloud icon** in the left ribbon, or
- Open the command palette (`Cmd/Ctrl + P`) → **"Word Cloud: Open Word Cloud"**

The panel opens on the right side and scans your vault automatically.

**Navigation:**
| Action | Result |
|---|---|
| Scroll wheel | Zoom in / out |
| Click + drag | Pan around |
| Double-click | Reset zoom & position |
| Click a word | Search for it across your vault |
| ↻ Refresh | Rescan vault |

## How It Works

1. Walks all `.md` files using Obsidian's `vault.getMarkdownFiles()`
2. Strips frontmatter, code blocks, wiki links, and markdown syntax
3. Tokenises and counts word frequency, removes stop words
4. Normalises word sizes into rank-based tiers for clear visual hierarchy
5. Renders using [wordcloud2.js](https://github.com/timdream/wordcloud2.js) inside a custom `ItemView`

## Development

```bash
git clone https://github.com/YOUR_USERNAME/obsidian-word-cloud
cd obsidian-word-cloud
npm install
npm run dev   # watch mode — rebuilds on save
```

Symlink the project folder into your vault's `.obsidian/plugins/obsidian-word-cloud/` for live testing, then use `Ctrl+R` in Obsidian to reload.

## License

MIT © Matthew
