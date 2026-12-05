// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  KONAMI_CODE,
  KonamiController,
  NOTICE_DISABLED,
  NOTICE_ENABLED,
} from "../konami";

function makeKeyEvent(
  key: string,
  options: Partial<KeyboardEventInit> = {},
): KeyboardEvent {
  return new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
    ...options,
  });
}

function dispatchKeys(
  target: EventTarget,
  keys: readonly string[],
  options: Partial<KeyboardEventInit> = {},
): KeyboardEvent[] {
  return keys.map((key) => {
    const event = makeKeyEvent(key, options);
    target.dispatchEvent(event);
    return event;
  });
}

const EXACT_SEQUENCE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

describe("KonamiController", () => {
  let notifications: string[];
  let controller: KonamiController;
  let toggleButton: HTMLButtonElement;
  let keydownListener: (event: KeyboardEvent) => void;
  let blurListener: () => void;

  beforeEach(() => {
    document.documentElement.className = "";
    document.body.className = "";
    document.body.innerHTML = "";

    toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.setAttribute("data-konami-toggle", "");
    toggleButton.setAttribute("aria-pressed", "false");
    document.body.appendChild(toggleButton);

    notifications = [];
    controller = new KonamiController(document, (message) => {
      notifications.push(message);
    });
    keydownListener = (event: KeyboardEvent) => controller.handleKeyDown(event);
    blurListener = () => controller.reset();
    document.addEventListener("keydown", keydownListener);
    window.addEventListener("blur", blurListener);
  });

  afterEach(() => {
    document.removeEventListener("keydown", keydownListener);
    window.removeEventListener("blur", blurListener);
  });

  it("toggles both html.psychedelic and body.klob-psychedelic on full Konami sequence", () => {
    expect(KONAMI_CODE).toEqual([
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
    ]);

    const events = dispatchKeys(document, EXACT_SEQUENCE);

    expect(document.documentElement.classList.contains("psychedelic")).toBe(true);
    expect(document.body.classList.contains("klob-psychedelic")).toBe(true);
    expect(toggleButton.getAttribute("aria-pressed")).toBe("true");
    expect(notifications).toEqual([NOTICE_ENABLED]);

    // 2nd+ arrow key prevents scroll default, 1st does not
    expect(events[0].defaultPrevented).toBe(false);
    expect(events[1].defaultPrevented).toBe(true);
    expect(events[4].defaultPrevented).toBe(true);

    // Repeating sequence toggles it back off
    dispatchKeys(document, ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "B", "A"]);
    expect(document.documentElement.classList.contains("psychedelic")).toBe(false);
    expect(document.body.classList.contains("klob-psychedelic")).toBe(false);
    expect(toggleButton.getAttribute("aria-pressed")).toBe("false");
    expect(notifications).toEqual([NOTICE_ENABLED, NOTICE_DISABLED]);
  });

  it("recovers overlapping prefix like extra ArrowUp at the start", () => {
    dispatchKeys(document, ["ArrowUp", ...EXACT_SEQUENCE]);

    expect(controller.isActive()).toBe(true);
    expect(notifications).toEqual([NOTICE_ENABLED]);
  });

  it("exits rainbow mode on Escape when active", () => {
    controller.setActive(true, true);
    expect(controller.isActive()).toBe(true);

    document.dispatchEvent(makeKeyEvent("Escape"));

    expect(document.documentElement.classList.contains("psychedelic")).toBe(false);
    expect(document.body.classList.contains("klob-psychedelic")).toBe(false);
    expect(toggleButton.getAttribute("aria-pressed")).toBe("false");
    expect(notifications).toEqual([NOTICE_ENABLED, NOTICE_DISABLED]);
  });

  it("turns off externally toggled body.klob-psychedelic on Escape", () => {
    document.body.classList.add("klob-psychedelic");
    expect(controller.isActive()).toBe(true);

    document.dispatchEvent(makeKeyEvent("Escape"));

    expect(controller.isActive()).toBe(false);
    expect(notifications).toEqual([NOTICE_DISABLED]);
  });

  it("does not exit on Escape when focus or target is inside an active modal, menu, or prompt", () => {
    controller.setActive(true, false);

    for (const className of ["modal-container", "menu", "prompt"]) {
      const overlay = document.createElement("div");
      overlay.className = className;
      const inner = document.createElement("div");
      inner.tabIndex = 0;
      overlay.appendChild(inner);
      document.body.appendChild(overlay);
      inner.focus();

      inner.dispatchEvent(makeKeyEvent("Escape"));
      expect(controller.isActive()).toBe(true);

      overlay.remove();
    }

    // Once overlay is closed, Escape exits cleanly
    document.body.dispatchEvent(makeKeyEvent("Escape"));
    expect(controller.isActive()).toBe(false);
  });

  it("ignores modified keys and key repeats", () => {
    dispatchKeys(document, ["ArrowUp", "ArrowUp"]);
    expect(controller.bufferLength).toBe(2);

    document.dispatchEvent(makeKeyEvent("ArrowDown", { repeat: true }));
    expect(controller.bufferLength).toBe(2);

    for (const modifier of ["ctrlKey", "metaKey", "altKey", "shiftKey"] as const) {
      dispatchKeys(document, ["ArrowUp", "ArrowUp"]);
      expect(controller.bufferLength).toBe(2);
      document.dispatchEvent(makeKeyEvent("ArrowDown", { [modifier]: true }));
      expect(controller.bufferLength).toBe(0);
    }
  });

  it("skips sequence capture inside interactive, editable, and overlay targets", () => {
    const targets: HTMLElement[] = [];

    const input = document.createElement("input");
    targets.push(input);

    const textarea = document.createElement("textarea");
    targets.push(textarea);

    const select = document.createElement("select");
    targets.push(select);

    const editable = document.createElement("div");
    editable.setAttribute("contenteditable", "true");
    targets.push(editable);

    const cmEditor = document.createElement("div");
    cmEditor.className = "cm-editor";
    const cmContent = document.createElement("div");
    cmContent.className = "cm-content";
    cmEditor.appendChild(cmContent);
    targets.push(cmEditor);

    const link = document.createElement("a");
    link.href = "#note";
    targets.push(link);

    const button = document.createElement("button");
    targets.push(button);

    const modal = document.createElement("div");
    modal.className = "modal-container";
    targets.push(modal);

    const menu = document.createElement("div");
    menu.setAttribute("role", "menu");
    targets.push(menu);

    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    targets.push(dialog);

    const promptEl = document.createElement("div");
    promptEl.className = "prompt";
    targets.push(promptEl);

    for (const el of targets) {
      document.body.appendChild(el);
      const dispatchOn = el === cmEditor ? cmContent : el;
      dispatchKeys(dispatchOn, EXACT_SEQUENCE);
      expect(controller.isActive()).toBe(false);
      el.remove();
    }
  });

  it("resets sequence buffer on window blur", () => {
    dispatchKeys(document, ["ArrowUp", "ArrowUp", "ArrowDown"]);
    expect(controller.bufferLength).toBe(3);

    window.dispatchEvent(new Event("blur"));
    expect(controller.bufferLength).toBe(0);

    dispatchKeys(document, ["ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]);
    expect(controller.isActive()).toBe(false);
  });

  it("ignores hidden persistent dialog/menu popovers when matching Konami and Escape", () => {
    const hiddenDialog = document.createElement("div");
    hiddenDialog.setAttribute("role", "dialog");
    hiddenDialog.hidden = true;
    const displayNoneMenu = document.createElement("div");
    displayNoneMenu.setAttribute("role", "menu");
    displayNoneMenu.style.display = "none";
    document.body.append(hiddenDialog, displayNoneMenu);

    dispatchKeys(document, EXACT_SEQUENCE);
    expect(controller.isActive()).toBe(true);

    document.dispatchEvent(makeKeyEvent("Escape"));
    expect(controller.isActive()).toBe(false);
  });

  it("cleans up both classes on cleanup()", () => {
    controller.setActive(true, false);
    expect(controller.isActive()).toBe(true);

    controller.cleanup();
    expect(document.documentElement.classList.contains("psychedelic")).toBe(false);
    expect(document.body.classList.contains("klob-psychedelic")).toBe(false);
    expect(toggleButton.getAttribute("aria-pressed")).toBe("false");
  });

  it("avoids double-notifying if setActive called redundantly", () => {
    const spy = vi.fn();
    const c = new KonamiController(document, spy);
    c.setActive(true, true);
    c.setActive(true, true);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
