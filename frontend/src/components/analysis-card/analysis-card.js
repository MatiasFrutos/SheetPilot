// frontend/src/components/analysis-card/analysis-card.js
"use strict";

export function renderAnalysisCard(item) {
  return `
    <article class="sp-analysis-card">
      <span>${item.label}</span>
      <strong>${item.value}</strong>
      <small>${item.description || ""}</small>
    </article>
  `;
}