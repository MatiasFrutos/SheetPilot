// frontend/src/components/export-panel/export-panel.js
"use strict";

export function renderExportPanel() {
  return `
    <section class="sp-export-panel">
      <div>
        <h2>Exportar archivo limpio</h2>
        <p>Descargá el resultado final con las columnas ordenadas y listas para trabajar.</p>
      </div>

      <div class="sp-export-panel__actions">
        <button class="sp-btn sp-btn--primary" data-action="export-csv">
          Descargar CSV
        </button>
        <button class="sp-btn sp-btn--dark" data-action="export-xlsx">
          Descargar XLSX
        </button>
      </div>
    </section>
  `;
}