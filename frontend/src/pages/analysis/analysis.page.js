// frontend/src/pages/analysis/analysis.page.js
"use strict";

import { renderAnalysisCard } from "../../components/analysis-card/analysis-card.js";
import { renderDataTable } from "../../components/data-table/data-table.js";
import { renderEmptyState, bindEmptyStateEvents } from "../../components/empty-state/empty-state.js";

export function renderAnalysisPage(data) {
  if (!data.analysis) {
    return renderEmptyState(
      "Todavía no hay análisis",
      "Primero cargá un archivo para que SheetPilot pueda detectar columnas y separadores.",
      "Cargar archivo",
      "/upload"
    );
  }

  const analysis = data.analysis;

  const cards = [
    {
      label: "Filas",
      value: analysis.rowsDetected,
      description: "Detectadas en el archivo"
    },
    {
      label: "Columnas",
      value: analysis.columnsDetected,
      description: "Propuesta inicial"
    },
    {
      label: "Separador",
      value: analysis.detectedSeparatorLabel,
      description: "Candidato más probable"
    },
    {
      label: "Confianza",
      value: `${analysis.confidence}%`,
      description: "Estimación automática"
    }
  ];

  return `
    <section class="sp-page sp-analysis-page">
      <div class="sp-page-head">
        <span class="sp-kicker">Análisis automático</span>
        <h2>Así se interpretó el archivo</h2>
        <p>
          Revisá la propuesta antes de editar columnas. Si la lectura es correcta,
          seguí al editor.
        </p>
      </div>

      <div class="sp-grid sp-grid--4">
        ${cards.map(renderAnalysisCard).join("")}
      </div>

      <section class="sp-panel">
        <div class="sp-panel__head">
          <div>
            <h3>Vista previa detectada</h3>
            <p>Primeras filas interpretadas por SheetPilot.</p>
          </div>

          <button class="sp-btn sp-btn--primary" data-action="go-columns">
            Editar columnas
          </button>
        </div>

        ${renderDataTable(data.analyzedRows, data.columns)}
      </section>
    </section>
  `;
}

export function bindAnalysisEvents() {
  bindEmptyStateEvents();

  const button = document.querySelector('[data-action="go-columns"]');

  if (button) {
    button.addEventListener("click", () => {
      window.SheetPilot.goTo("/columns");
    });
  }
}