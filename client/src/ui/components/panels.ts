import { requiredElement } from "@platform/components/index.js";
export type OpenPanel = (
  kind: string,
  title: string,
  markup: string,
) => HTMLElement;

export function gamePanels(board: HTMLElement) {
  const dialog = document.createElement("dialog");
  dialog.className = "game-panel";
  dialog.setAttribute("aria-modal", "false");
  dialog.setAttribute("aria-labelledby", "game-panel-title");
  dialog.innerHTML =
    '<div class="dialog-inner"><button type="button" class="dialog-close icon-button" aria-label="Fechar janela">×</button><h2 id="game-panel-title"></h2><div class="panel-body"></div></div>';
  board.append(dialog);
  const closeButton = requiredElement(dialog, "button");
  const heading = requiredElement(dialog, "h2");
  const body = requiredElement<HTMLElement>(dialog, ".panel-body");
  let trigger: HTMLElement | null = null;
  function close() {
    if (!dialog.open) return;
    const restore = dialog.contains(document.activeElement);
    dialog.close();
    body.replaceChildren();
    if (restore && trigger?.isConnected) trigger.focus({ preventScroll: true });
    trigger = null;
  }
  const open: OpenPanel = (kind, title, markup) => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && !dialog.contains(active))
      trigger = active;
    const toast = board.querySelector("#aviso");
    if (toast) toast.textContent = "";
    dialog.dataset.panel = kind;
    heading.textContent = title;
    body.innerHTML = markup;
    if (!dialog.open) dialog.show();
    dialog.scrollTop = 0;
    closeButton.focus({ preventScroll: true });
    return body;
  };
  function onEscape(event: KeyboardEvent) {
    if (
      event.key === "Escape" &&
      dialog.open &&
      !document.querySelector("#dialogo[open]")
    ) {
      event.preventDefault();
      close();
    }
  }
  closeButton.onclick = close;
  document.addEventListener("keydown", onEscape);
  const platform = document.getElementById("dialogo");
  const onAccount = () => {
    if (platform?.hasAttribute("open")) close();
  };
  const observer = new MutationObserver(onAccount);
  if (platform)
    observer.observe(platform, { attributes: true, attributeFilter: ["open"] });
  return {
    open,
    close,
    dispose() {
      observer.disconnect();
      document.removeEventListener("keydown", onEscape);
      dialog.remove();
    },
  };
}
