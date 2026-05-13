// frontend/src/pages/dashboard/dashboard.page.js
"use strict";

import { renderAnalysisCard } from "../../components/analysis-card/analysis-card.js";
import { renderFileSummary } from "../../components/file-summary/file-summary.js";

export function renderDashboardPage(data) {
  const analysis = data.analysis;

  const cards = [
    {
      label: "Archivos procesados",
      value: data.processedFiles || 0,
      description: "Sesión actual"
    },
    {
      label: "Filas detectadas",
      value: analysis?.rowsDetected || 0,
      description: "Sin contar encabezados"
    },
    {
      label: "Columnas activas",
      value: data.columns?.filter((column) => column.visible !== false).length || 0,
      description: "Disponibles para exportar"
    },
    {
      label: "Separador",
      value: analysis?.detectedSeparatorLabel || "-",
      description: "Detección automática"
    }
  ];

  return `
    <section class="sp-page sp-dashboard">
      <div class="sp-hero">
        <div>
          <span class="sp-kicker">CSV · TXT · XLSX</span>
          <h2>Ordená archivos mal abiertos en Excel</h2>
          <p>
            SheetPilot analiza datos pegados en una sola columna, detecta separadores
            y te permite editar columnas antes de exportar.
          </p>
        </div>

        <button class="sp-btn sp-btn--primary" data-action="start-upload">
          Empezar ahora
        </button>
      </div>

      ${renderFileSummary(data)}

      <div class="sp-grid sp-grid--4">
        ${cards.map(renderAnalysisCard).join("")}
      </div>

      <section class="sp-panel">
        <div class="sp-panel__head">
          <div>
            <h3>Flujo de trabajo</h3>
            <p>Cargar, analizar, corregir, previsualizar y exportar.</p>
          </div>
        </div>

        <div class="sp-steps">
          <div><strong>1</strong><span>Cargar archivo</span></div>
          <div><strong>2</strong><span>Detectar separador</span></div>
          <div><strong>3</strong><span>Editar columnas</span></div>
          <div><strong>4</strong><span>Exportar limpio</span></div>
        </div>
      </section>
    </section>
  `;
}

export function bindDashboardEvents() {
  const button = document.querySelector('[data-action="start-upload"]');

  if (button) {
    button.addEventListener("click", () => {
      window.SheetPilot.goTo("/upload");
    });
  }
}