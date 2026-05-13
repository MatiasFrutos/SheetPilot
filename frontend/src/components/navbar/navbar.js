// frontend/src/components/navbar/navbar.js
"use strict";

export function renderNavbar(title = "Dashboard") {
  return `
    <header class="sp-navbar">
      <div class="sp-navbar__title">
        <span class="sp-navbar__eyebrow">SheetPilot</span>
        <h1>${title}</h1>
      </div>

      <div class="sp-navbar__actions">
        <button class="sp-btn sp-btn--ghost" data-action="reset-demo">
          Reiniciar
        </button>
        <button class="sp-btn sp-btn--primary" data-action="go-upload">
          Cargar archivo
        </button>
      </div>
    </header>
  `;
}

export function bindNavbarEvents() {
  const uploadBtn = document.querySelector('[data-action="go-upload"]');
  const resetBtn = document.querySelector('[data-action="reset-demo"]');

  if (uploadBtn) {
    uploadBtn.addEventListener("click", () => {
      window.SheetPilot.goTo("/upload");
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      window.SheetPilot.state.reset();
      window.SheetPilot.goTo("/");
    });
  }
}