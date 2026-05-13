// frontend/src/components/modal/modal.js
"use strict";

export function openModal(content) {
  const root = document.getElementById("modal-root");

  root.innerHTML = `
    <div class="sp-modal-backdrop" data-action="close-modal">
      <div class="sp-modal" role="dialog" aria-modal="true">
        ${content}
      </div>
    </div>
  `;

  root.querySelector("[data-action='close-modal']").addEventListener("click", (event) => {
    if (event.target.dataset.action === "close-modal") {
      closeModal();
    }
  });
}

export function closeModal() {
  document.getElementById("modal-root").innerHTML = "";
}