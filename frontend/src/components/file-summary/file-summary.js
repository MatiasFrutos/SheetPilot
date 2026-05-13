// frontend/src/components/file-summary/file-summary.js
"use strict";

export function renderFileSummary(data) {
  const file = data.uploadedFile;
  const analysis = data.analysis;

  if (!file) {
    return `
      <section class="sp-file-summary">
        <strong>Sin archivo cargado</strong>
        <span>Cargá un CSV, TXT o XLSX para comenzar.</span>
      </section>
    `;
  }

  return `
    <section class="sp-file-summary">
      <div>
        <span>Archivo</span>
        <strong>${file.name}</strong>
      </div>

      <div>
        <span>Filas</span>
        <strong>${analysis?.rowsDetected || 0}</strong>
      </div>

      <div>
        <span>Columnas</span>
        <strong>${analysis?.columnsDetected || 0}</strong>
      </div>

      <div>
        <span>Separador</span>
        <strong>${analysis?.detectedSeparatorLabel || "-"}</strong>
      </div>
    </section>
  `;
}