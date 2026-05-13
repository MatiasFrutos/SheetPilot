// frontend/src/pages/preview/preview.page.js
"use strict";

import { renderDataTable } from "../../components/data-table/data-table.js";
import { renderEmptyState, bindEmptyStateEvents } from "../../components/empty-state/empty-state.js";

export function renderPreviewPage(data) {
  if (!data.analyzedRows.length) {
    return renderEmptyState(
      "No hay datos para previsualizar",
      "Primero cargá un archivo y revisá el análisis automático.",
      "Cargar archivo",
      "/upload"
    );
  }

  return `
    <section class="sp-page sp-preview-page">
      <div class="sp-page-head">
        <span class="sp-kicker">Control final</span>
        <h2>Vista previa del archivo limpio</h2>
        <p>
          Esta es la estructura que se usará para exportar el CSV o Excel.
        </p>
      </div>

      <section class="sp-panel">
        <div class="sp-panel__head">
          <div>
            <h3>Resultado preliminar</h3>
            <p>Se muestran las primeras filas para validar el orden.</p>
          </div>

          <button class="sp-btn sp-btn--primary" data-action="go-export">
            Exportar
          </button>
        </div>

        ${renderDataTable(data.analyzedRows, data.columns, { limit: 50 })}
      </section>
    </section>
  `;
}

export function bindPreviewEvents() {
  bindEmptyStateEvents();

  const button = document.querySelector("[data-action='go-export']");

  if (button) {
    button.addEventListener("click", () => {
      window.SheetPilot.goTo("/export");
    });
  }
}