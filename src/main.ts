import { Plugin, WorkspaceLeaf } from "obsidian";
import { WordCloudView, VIEW_TYPE_WORD_CLOUD } from "./WordCloudView";

export default class WordCloudPlugin extends Plugin {
  async onload(): Promise<void> {
    // Register the custom view
    this.registerView(
      VIEW_TYPE_WORD_CLOUD,
      (leaf) => new WordCloudView(leaf, this)
    );

    // Ribbon icon
    this.addRibbonIcon("cloud", "Open Word Cloud", () => {
      this.activateView();
    });

    // Command palette entry
    this.addCommand({
      id: "open-word-cloud",
      name: "Open Word Cloud",
      callback: () => {
        this.activateView();
      },
    });
  }

  onunload(): void {
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_WORD_CLOUD);
  }

  async activateView(): Promise<void> {
    const { workspace } = this.app;

    // Reuse existing leaf if open
    const existing = workspace.getLeavesOfType(VIEW_TYPE_WORD_CLOUD);
    if (existing.length > 0) {
      workspace.revealLeaf(existing[0]);
      return;
    }

    // Otherwise open in the right sidebar
    const leaf: WorkspaceLeaf | null = workspace.getRightLeaf(false);
    if (!leaf) return;

    await leaf.setViewState({ type: VIEW_TYPE_WORD_CLOUD, active: true });
    workspace.revealLeaf(leaf);
  }
}
