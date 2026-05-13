// frontend/src/components/empty-state/empty-state.js
"use strict";

export function renderEmptyState(title, description, actionLabel = null, actionPath = null) {
  return `
    <section class="sp-empty-state">
      <div class="sp-empty-state__icon">∅</div>
      <h2>${title}</h2>
      <p>${description}</p>
      ${
        actionLabel
          ? `<button class="sp-btn sp-btn--primary" data-empty-action="${actionPath}">${actionLabel}</button>`
          : ""
      }
    </section>
  `;
}

export function bindEmptyStateEvents() {
  document.querySelectorAll("[data-empty-action]").forEach((button) => {
    button.addEventListener("click", () => {
      window.SheetPilot.goTo(button.dataset.emptyAction);
    });
  });
}