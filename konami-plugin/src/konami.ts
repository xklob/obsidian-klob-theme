export const KONAMI_CODE = [
  "arrowup",
  "arrowup",
  "arrowdown",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "arrowleft",
  "arrowright",
  "b",
  "a",
] as const;

export const INTERACTIVE_TARGET_SELECTOR = [
  "input",
  "textarea",
  "select",
  '[contenteditable]:not([contenteditable="false"])',
  ".cm-content",
  ".cm-editor",
  ".modal-container",
  ".menu",
  '[role="menu"]',
  '[role="dialog"]',
  '[role="textbox"]',
  '[role="slider"]',
  '[role="tablist"]',
  '[role="radiogroup"]',
  '[role="spinbutton"]',
  ".prompt",
  "a[href]",
  "button",
].join(", ");

export const ACTIVE_OVERLAY_SELECTOR = [
  ".modal-container",
  ".menu",
  ".prompt",
  ".suggestion-container",
  "dialog[open]",
  '[role="dialog"]',
  '[role="menu"]',
  '[aria-haspopup][aria-expanded="true"]',
].join(", ");

export const NOTICE_ENABLED = "Rainbow effect on // press Escape to exit";
export const NOTICE_DISABLED = "Rainbow effect off";

function closestElement(target: EventTarget | null, selector: string): Element | null {
  if (!target) return null;
  if (typeof Element !== "undefined" && target instanceof Element) {
    return target.closest(selector);
  }
  const maybeNode = target as { parentElement?: Element | null };
  return maybeNode.parentElement ? maybeNode.parentElement.closest(selector) : null;
}

function isElementVisible(element: Element): boolean {
  if (element.closest("[hidden], .is-hidden, .claudian-hidden")) {
    return false;
  }
  const win = element.ownerDocument?.defaultView;
  if (win && typeof win.getComputedStyle === "function") {
    const style = win.getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") {
      return false;
    }
  }
  return true;
}

export class KonamiController {
  private readonly entered: string[] = [];

  constructor(
    private readonly doc: Document,
    private readonly onNotify?: (message: string) => void,
  ) {}

  get bufferLength(): number {
    return this.entered.length;
  }

  isActive(): boolean {
    return (
      this.doc.documentElement.classList.contains("psychedelic") ||
      Boolean(this.doc.body?.classList.contains("klob-psychedelic"))
    );
  }

  reset(): void {
    this.entered.length = 0;
  }

  syncControls(): void {
    const active = this.isActive();
    for (const button of this.doc.querySelectorAll<HTMLElement>("[data-konami-toggle]")) {
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("is-active", active);
    }
    for (const message of this.doc.querySelectorAll<HTMLElement>("[data-konami-status]")) {
      message.textContent = active ? NOTICE_ENABLED : NOTICE_DISABLED;
    }
  }

  setActive(enabled: boolean, notify = false): boolean {
    this.reset();
    const wasActive = this.isActive();
    this.doc.documentElement.classList.toggle("psychedelic", enabled);
    this.doc.body?.classList.toggle("klob-psychedelic", enabled);
    this.syncControls();

    if (notify && wasActive !== enabled) {
      this.onNotify?.(enabled ? NOTICE_ENABLED : NOTICE_DISABLED);
    }
    return enabled;
  }

  toggle(notify = true): boolean {
    return this.setActive(!this.isActive(), notify);
  }

  cleanup(): void {
    this.reset();
    this.doc.documentElement.classList.remove("psychedelic");
    this.doc.body?.classList.remove("klob-psychedelic");
    this.syncControls();
  }

  private hasActiveOverlay(target: EventTarget | null): boolean {
    const targetOverlay = closestElement(target, ACTIVE_OVERLAY_SELECTOR);
    if (targetOverlay && isElementVisible(targetOverlay)) return true;

    const focusedOverlay = closestElement(this.doc.activeElement, ACTIVE_OVERLAY_SELECTOR);
    if (focusedOverlay && isElementVisible(focusedOverlay)) return true;

    for (const candidate of this.doc.querySelectorAll(ACTIVE_OVERLAY_SELECTOR)) {
      if (isElementVisible(candidate)) return true;
    }
    return false;
  }

  private isInteractiveTarget(target: EventTarget | null): boolean {
    return (
      closestElement(target, INTERACTIVE_TARGET_SELECTOR) !== null ||
      closestElement(this.doc.activeElement, INTERACTIVE_TARGET_SELECTOR) !== null
    );
  }

  handleKeyDown(event: KeyboardEvent): void {
    if (event.repeat) return;

    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      this.hasActiveOverlay(event.target)
    ) {
      this.reset();
      return;
    }

    if (event.key === "Escape") {
      this.reset();
      if (this.isActive()) {
        this.setActive(false, true);
      }
      return;
    }

    if (this.isInteractiveTarget(event.target)) {
      this.reset();
      return;
    }

    this.entered.push(event.key.toLowerCase());
    while (
      this.entered.length > 0 &&
      !this.entered.every((key, index) => key === KONAMI_CODE[index])
    ) {
      this.entered.shift();
    }

    if (this.entered.length >= 2 && event.key.startsWith("Arrow")) {
      event.preventDefault();
    }

    if (this.entered.length === KONAMI_CODE.length) {
      this.toggle(true);
    }
  }
}
