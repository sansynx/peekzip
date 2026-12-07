// Page chrome: input-modality tracking, drop-zone highlight and the Help/Privacy dialog.

const root = document.documentElement;
const NAVIGATION_KEYS = new Set([
  "Tab",
  "ArrowDown",
  "ArrowUp",
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
  "PageUp",
  "PageDown",
  "Escape",
]);

// Hide focus rings for pointer users, bring them back on the first navigation key.
const usePointer = () => root.setAttribute("data-pointer", "");
document.addEventListener("pointerdown", usePointer, {
  capture: true,
  passive: true,
});
document.addEventListener("wheel", usePointer, { passive: true });
document.addEventListener(
  "keydown",
  (event) => {
    if (NAVIGATION_KEYS.has(event.key)) root.removeAttribute("data-pointer");
  },
  true,
);

const zone = document.querySelector<HTMLLabelElement>("#dropzone")!;
const clearDrag = () => zone.classList.remove("dragging");
zone.addEventListener("dragover", (event) => {
  if (!event.dataTransfer?.types.includes("Files")) return;
  event.preventDefault();
  zone.classList.add("dragging");
});
zone.addEventListener("dragleave", (event) => {
  if (!(event.relatedTarget instanceof Node && zone.contains(event.relatedTarget)))
    clearDrag();
});
document.addEventListener("drop", clearDrag);
window.addEventListener("blur", clearDrag);

type Topic = { title: string; sections: [heading: string, copy: string][] };
const topics: Record<string, Topic> = {
  help: {
    title: "How it works",
    sections: [
      [
        "Open an archive",
        "Choose a ZIP from your device, or paste a direct .zip URL with the same protocol, host and port as this site. The ZIP must support byte ranges. Redirects are blocked.",
      ],
      [
        "Find the file",
        "Search by name or folder, then select a file. On phones, Files shows the current ZIP’s contents. Inside a child ZIP, Back to main files returns to the outer archive.",
      ],
      [
        "Save or share",
        "Save file downloads the selected entry. For a local ZIP, Share lets you upload just that file and create a link that lasts 24 hours.",
      ],
    ],
  },
  privacy: {
    title: "What leaves your device",
    sections: [
      [
        "From your device",
        "Your local ZIP stays in this browser. A file is uploaded only when you choose Create file link for that entry.",
      ],
      [
        "From a URL",
        "Your browser requests byte ranges from this site without cookies. The host sees your IP and the requested ranges. Other origins and redirects are blocked.",
      ],
      [
        "When you share",
        "A new local file link gives anyone with the link access to that one entry for 24 hours. A hosted ZIP link includes the source and selected path, and recipients can browse the archive. Source URLs with a query or fragment cannot be shared.",
      ],
    ],
  },
};

const dialog = document.querySelector<HTMLDialogElement>("#info-dialog")!;
const heading = dialog.querySelector("h2")!;
const copy = dialog.querySelector(".dialog-copy")!;

for (const button of document.querySelectorAll<HTMLButtonElement>("[data-dialog]")) {
  button.addEventListener("click", () => {
    const { title, sections } = topics[button.dataset.dialog!];
    dialog.dataset.topic = button.dataset.dialog;
    heading.textContent = title;
    const list = document.createElement("dl");
    for (const [term, detail] of sections) {
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = term;
      dd.textContent = detail;
      list.append(dt, dd);
    }
    copy.replaceChildren(list);
    dialog.showModal();
  });
}

dialog.querySelector("button")!.addEventListener("click", () => dialog.close());
// A click on the backdrop targets the <dialog> itself, outside its padding box.
dialog.addEventListener("click", (event) => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  const inside =
    event.clientX >= box.left &&
    event.clientX <= box.right &&
    event.clientY >= box.top &&
    event.clientY <= box.bottom;
  if (!inside) dialog.close();
});
