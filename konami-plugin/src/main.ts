import { Notice, Plugin } from "obsidian";
import { KonamiController } from "./konami";

export default class KlobKonamiPlugin extends Plugin {
  private controller!: KonamiController;
  private classObserver: MutationObserver | null = null;

  onload(): void {
    this.controller = new KonamiController(document, (message) => {
      new Notice(message);
    });

    this.addCommand({
      id: "toggle-konami-rainbow",
      name: "Toggle konami rainbow effect",
      callback: () => {
        this.controller.toggle(true);
      },
    });

    const statusBarItem = this.addStatusBarItem();
    statusBarItem.addClass("klob-konami-status-item");

    const toggleButton = statusBarItem.createEl("button", {
      type: "button",
      cls: "klob-konami-toggle",
      attr: {
        "aria-label": "Rainbow effect",
        "aria-pressed": "false",
        "data-konami-toggle": "",
        title: "Toggle konami rainbow effect (↑↑↓↓←→←→BA)",
      },
    });

    toggleButton.createSpan({
      cls: "klob-konami-slashes",
      text: "//",
      attr: {
        "aria-hidden": "true",
        "data-konami-ink": "",
      },
    });
    toggleButton.createSpan({
      cls: "klob-konami-label",
      text: "Rainbow",
    });

    this.registerDomEvent(toggleButton, "click", () => {
      toggleButton.blur();
      this.controller.toggle(true);
    });

    this.registerDomEvent(document, "keydown", (event: KeyboardEvent) => {
      this.controller.handleKeyDown(event);
    });

    this.registerDomEvent(window, "blur", () => {
      this.controller.reset();
    });

    if (typeof MutationObserver !== "undefined") {
      this.classObserver = new MutationObserver(() => {
        this.controller.syncControls();
      });
      this.classObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });
      if (document.body) {
        this.classObserver.observe(document.body, {
          attributes: true,
          attributeFilter: ["class"],
        });
      }
    }

    this.controller.syncControls();
  }

  onunload(): void {
    this.classObserver?.disconnect();
    this.classObserver = null;
    this.controller?.cleanup();
  }
}
