// The regular link still leads to the documents index without dialog support.
(() => {
  const trigger = document.querySelector("[data-legal-open]");
  const sheet = document.querySelector("#footer-documents");
  if (!trigger || !sheet || typeof sheet.showModal !== "function") return;
  const heading = sheet.querySelector(".legal-heading");
  trigger.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (!sheet.open) sheet.showModal();
  });
  sheet.addEventListener("click", (event) => {
    if (event.target === sheet || event.target.closest(".legal-close")) sheet.close();
  });
  let start;
  heading.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.target.closest("button")) return;
    start = {id:event.pointerId, y:event.clientY};
    heading.setPointerCapture(event.pointerId);
  });
  heading.addEventListener("pointerup", (event) => {
    if (start?.id === event.pointerId && event.clientY - start.y > 44) sheet.close();
    start = null;
  });
  heading.addEventListener("pointercancel", () => { start = null; });
})();
