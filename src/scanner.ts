import { App } from "obsidian";
import { STOP_WORDS } from "./stopwords";

const MIN_WORD_LENGTH = 3;
const TOP_WORDS_LIMIT = 120;
const MIN_COUNT = 3; // must appear at least 3× to be worth showing

/**
 * Scans the entire vault and returns a weighted word list
 * sorted by frequency, ready for wordcloud2.js.
 */
export async function scanVault(app: App): Promise<[string, number][]> {
  const files = app.vault.getMarkdownFiles();
  const wordCount = new Map<string, number>();

  for (const file of files) {
    const content = await app.vault.cachedRead(file);
    const words = extractWords(content);
    for (const word of words) {
      wordCount.set(word, (wordCount.get(word) ?? 0) + 1);
    }
  }

  return Array.from(wordCount.entries())
    .filter(([word, count]) =>
      !STOP_WORDS.has(word) &&
      word.length >= MIN_WORD_LENGTH &&
      count >= MIN_COUNT
    )
    .sort((a, b) => b[1] - a[1])
    .slice(0, TOP_WORDS_LIMIT);
}

/**
 * Strips markdown syntax from a note's content and returns
 * an array of lowercase words.
 */
function extractWords(content: string): string[] {
  // Strip YAML frontmatter
  content = content.replace(/^---[\s\S]*?---\s*\n/, "");

  content = content
    // Code blocks (fenced)
    .replace(/```[\s\S]*?```/g, " ")
    // Inline code
    .replace(/`[^`]+`/g, " ")
    // Image embeds ![[...]]
    .replace(/!\[\[.*?\]\]/g, " ")
    // Wiki links [[note|alias]] → alias, [[note]] → note
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, alias) => alias ?? target)
    // Markdown links [text](url) → text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    // Bare URLs
    .replace(/https?:\/\/\S+/g, " ")
    // Headings #
    .replace(/^#+\s/gm, " ")
    // Bold / italic / strikethrough markers
    .replace(/[*_~]+/g, " ")
    // Blockquotes / tables / horizontal rules
    .replace(/^[>|]+\s?/gm, " ")
    .replace(/^---+$/gm, " ")
    // Remaining non-alpha characters (keep hyphens inside words)
    .replace(/[^a-zA-Z\s-]/g, " ")
    .toLowerCase();

  return content
    .split(/\s+/)
    // Trim leading/trailing hyphens
    .map((w) => w.replace(/^-+|-+$/g, ""))
    .filter((w) => w.length >= MIN_WORD_LENGTH);
}
