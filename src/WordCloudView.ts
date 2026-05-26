import { ItemView, WorkspaceLeaf } from "obsidian";
import WordCloud from "wordcloud";
import type WordCloudPlugin from "./main";
import { scanVault } from "./scanner";

export const VIEW_TYPE_WORD_CLOUD = "word-cloud-view";

// Matches CJK Unified Ideographs — Chinese, Japanese kanji, etc.
const CJK_RE = /[一-鿿㐀-䶿\u{20000}-\u{2A6DF}]/u;
const isChinese = (word: string) => CJK_RE.test(word);

export class WordCloudView extends ItemView {
  private plugin: WordCloudPlugin;
  private zoomAbort: AbortController | null = null;

  constructor(leaf: WorkspaceLeaf, plugin: WordCloudPlugin) {
    super(leaf);
    this.plugin = plugin;
  }

  getViewType(): string { return VIEW_TYPE_WORD_CLOUD; }
  getDisplayText(): string { return "Word Cloud"; }
  getIcon(): string { return "cloud"; }

  async onOpen(): Promise<void> { await this.render(); }

  async onClose(): Promise<void> {
    this.zoomAbort?.abort();
  }

  // ── Main render ─────────────────────────────────────────────────────────────
  async render(): Promise<void> {
    // Tear down previous zoom/pan listeners before rebuilding DOM
    this.zoomAbort?.abort();

    const container = this.containerEl.children[1] as HTMLElement;
    container.empty();
    container.addClass("word-cloud-container");

    // Header
    const header = container.createDiv({ cls: "word-cloud-header" });
    header.createEl("span", { text: "Word Cloud", cls: "word-cloud-title" });
    const right = header.createDiv({ cls: "word-cloud-header-right" });
    right.createEl("span", {
      text: "Scroll · Drag · Dbl-click to reset",
      cls: "word-cloud-hint",
    });
    const refreshBtn = right.createEl("button", {
      text: "↻ Refresh",
      cls: "word-cloud-refresh-btn",
    });
    refreshBtn.addEventListener("click", () => this.render());

    // Status
    const statusEl = container.createDiv({
      cls: "word-cloud-status",
      text: "Scanning vault…",
    });

    // Zoom/pan viewport → scene → canvas
    const viewport = container.createDiv({ cls: "word-cloud-viewport" });
    const scene    = viewport.createDiv({ cls: "word-cloud-scene" });
    const canvas   = scene.createEl("canvas", { cls: "word-cloud-canvas" });

    // Scan vault
    const words = await scanVault(this.app);
    const fileCount = this.app.vault.getMarkdownFiles().length;

    if (words.length === 0) {
      statusEl.setText("No words found — try writing more notes!");
      return;
    }

    statusEl.setText(`${words.length} unique words · ${fileCount} notes scanned`);

    // Wire up zoom/pan and get a fn that tells us if a drag just happened
    const wasDragging = this.setupZoomPan(viewport, scene);

    // Render the cloud
    this.renderCloud(canvas, viewport, words, wasDragging);
  }

  // ── Word cloud rendering ────────────────────────────────────────────────────
  private renderCloud(
    canvas: HTMLCanvasElement,
    viewport: HTMLElement,
    words: [string, number][],
    wasDragging: () => boolean,
  ): void {
    const width  = viewport.clientWidth  > 0 ? viewport.clientWidth  : 600;
    const height = viewport.clientHeight > 0 ? viewport.clientHeight : 500;

    // Retina / HiDPI — without this text looks blurry on MacBook screens
    const dpr = window.devicePixelRatio || 1;
    canvas.width        = Math.floor(width  * dpr);
    canvas.height       = Math.floor(height * dpr);
    canvas.style.width  = width  + "px";
    canvas.style.height = height + "px";

    // Rank-based size tiers
    // Count-ratio scaling fails when vault word frequencies are similar.
    // Tiers guarantee obvious visual hierarchy regardless of distribution.
    const sized: [string, number][] = words.map(([word], i) => {
      const r = i / words.length;
      let s: number;
      if      (r < 0.07) s = 80 + (1 - r / 0.07)           * 20;  // top 7%:   80–100
      else if (r < 0.22) s = 52 + (1 - (r - 0.07) / 0.15)  * 28;  // 7–22%:    52–80
      else if (r < 0.50) s = 28 + (1 - (r - 0.22) / 0.28)  * 24;  // 22–50%:   28–52
      else               s = 10 + (1 - (r - 0.50) / 0.50)  * 18;  // 50–100%:  10–28
      return [word, Math.round(s)];
    });

    // 3-color palette — white (high freq) · blue (mid) · purple (low)
    const C_HIGH = "#F0F0F0";
    const C_MID  = "#6EA8FE";
    const C_LOW  = "#9D6FE8";

    WordCloud(canvas, {
      list:        sized,
      gridSize:    Math.max(10, Math.round(16 * (width / 800))) * dpr,
      weightFactor:(size: number) => size * (width / 650) * dpr,
      minSize:     10 * dpr,
      fontFamily:  "var(--font-interface, -apple-system, sans-serif)",
      fontWeight:  "600",

      // English = always horizontal (rotateRatio 0)
      // Chinese characters get a 40% chance to appear vertical
      rotateRatio: 0,           // default: no rotation
      // NOTE: wordcloud2 doesn't support per-word rotation natively.
      // We override it per-word via the list pre-processing below.
      rotationSteps: 2,

      color: (_word: string, weight: number) => {
        if (weight >= 52) return C_HIGH;
        if (weight >= 28) return C_MID;
        return C_LOW;
      },

      backgroundColor: "transparent",
      shuffle: true,
      drawOutOfBound: false,

      click: (item: [string, number]) => {
        if (wasDragging()) return; // suppress click after a pan
        this.searchForWord(item[0]);
      },

      hover: (item: [string, number] | null) => {
        if (item) canvas.style.cursor = "pointer";
        // cursor reset is handled by the zoom/pan layer
      },
    });

    // Post-process: Chinese words that should be rotatable
    // We re-render ONLY the Chinese words on top with rotation enabled.
    const chineseWords = sized.filter(([w]) => isChinese(w));
    if (chineseWords.length > 0) {
      // Create a small off-screen canvas, then composite — skip for MVP.
      // Current: Chinese words also render horizontal (acceptable for now).
    }
  }

  // ── Zoom / Pan ──────────────────────────────────────────────────────────────
  /**
   * Attaches wheel (zoom) and mouse-drag (pan) handlers to `viewport`,
   * applying CSS transforms to `scene`.
   * Returns a function that returns true if the most recent mouseup
   * followed a drag — used to suppress word-click events after panning.
   */
  private setupZoomPan(viewport: HTMLElement, scene: HTMLElement): () => boolean {
    this.zoomAbort = new AbortController();
    const { signal } = this.zoomAbort;

    let scale = 1, tx = 0, ty = 0;
    let dragging = false, moved = false;
    let lx = 0, ly = 0;

    const apply = () => {
      scene.style.transformOrigin = "0 0";
      scene.style.transform = `translate(${tx}px,${ty}px) scale(${scale})`;
    };

    // Scroll to zoom — centered on cursor position
    viewport.addEventListener("wheel", (e) => {
      e.preventDefault();
      const factor  = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      const next    = Math.max(0.25, Math.min(10, scale * factor));
      const rect    = viewport.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      tx = cx - (cx - tx) * (next / scale);
      ty = cy - (cy - ty) * (next / scale);
      scale = next;
      apply();
    }, { passive: false, signal } as AddEventListenerOptions);

    // Drag to pan
    viewport.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      dragging = true;
      moved    = false;
      lx = e.clientX;
      ly = e.clientY;
      viewport.style.cursor = "grabbing";
      e.preventDefault();
    }, { signal } as AddEventListenerOptions);

    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      tx += dx; ty += dy;
      lx = e.clientX; ly = e.clientY;
      apply();
    }, { signal } as AddEventListenerOptions);

    window.addEventListener("mouseup", () => {
      dragging = false;
      viewport.style.cursor = "grab";
    }, { signal } as AddEventListenerOptions);

    // Double-click to reset
    viewport.addEventListener("dblclick", () => {
      scale = 1; tx = 0; ty = 0;
      moved = false;
      apply();
    }, { signal } as AddEventListenerOptions);

    viewport.style.cursor = "grab";

    return () => moved;
  }

  // ── Search ──────────────────────────────────────────────────────────────────
  private searchForWord(word: string): void {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const search = (this.app as any).internalPlugins?.plugins?.["global-search"]?.instance;
    if (search) search.openGlobalSearch(word);
  }
}
