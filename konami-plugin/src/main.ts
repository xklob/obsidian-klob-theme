import { Notice, Plugin } from "obsidian";
import { KonamiController } from "./konami";

export default class KlobKonamiPlugin extends Plugin {
  private controller!: KonamiController;
  private classObserver: MutationObserver | null = null;

  onload(): void {
    this.controller = new KonamiController(document, (message) => {
      new Notice(message);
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
