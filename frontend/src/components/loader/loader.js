// frontend/src/components/loader/loader.js
"use strict";

export function renderLoader(text = "Procesando archivo...") {
  return `
    <div class="sp-loader">
      <div class="sp-loader__spinner"></div>
      <span>${text}</span>
    </div>
  `;
}