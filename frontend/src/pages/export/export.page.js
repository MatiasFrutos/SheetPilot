// frontend/src/pages/export/export.page.js
"use strict";

import { renderExportPanel } from "../../components/export-panel/export-panel.js";
import { renderDataTable } from "../../components/data-table/data-table.js";
import { renderEmptyState, bindEmptyStateEvents } from "../../components/empty-state/empty-state.js";
import { exportService } from "../../services/export.service.js";
import { showToast } from "../../components/toast/toast.js";

export function renderExportPage(data) {
  if (!data.exportReady) {
    return renderEmptyState(
      "El archivo todavía no está listo",
      "Completá el análisis y la edición de columnas antes de exportar.",
      "Cargar archivo",
      "/upload"
    );
  }

  return `
    <section class="sp-page sp-export-page">
      <div class="sp-page-head">
        <span class="sp-kicker">Descarga final</span>
        <h2>Exportar archivo</h2>
        <p>
          Generá el archivo limpio para abrirlo correctamente en Excel,
          Google Sheets o cualquier sistema administrativo.
        </p>
      </div>

      ${renderExportPanel()}

      <section class="sp-panel">
        <div class="sp-panel__head">
          <div>
            <h3>Datos que se van a exportar</h3>
            <p>Solo se incluyen columnas visibles.</p>
          </div>
        </div>

        ${renderDataTable(data.analyzedRows, data.columns, { limit: 10 })}
      </section>
    </section>
  `;
}

export function bindExportEvents() {
  bindEmptyStateEvents();

  const csvButton = document.querySelector("[data-action='export-csv']");
  const xlsxButton = document.querySelector("[data-action='export-xlsx']");

  if (csvButton) {
    csvButton.addEventListener("click", () => {
      const data = window.SheetPilot.state.get();
      exportService.downloadCsv(data.analyzedRows, data.columns);
      showToast("CSV exportado correctamente.", "success");
    });
  }

  if (xlsxButton) {
    xlsxButton.addEventListener("click", () => {
      const data = window.SheetPilot.state.get();
      exportService.downloadXlsxFallback(data.analyzedRows, data.columns);
      showToast("Excel exportado correctamente.", "success");
    });
  }
}