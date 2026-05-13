// frontend/src/components/upload-box/upload-box.js
"use strict";

export function renderUploadBox() {
  return `
    <section class="sp-upload-box" id="drop-zone">
      <input
        id="file-input"
        class="sp-upload-box__input"
        type="file"
        accept=".csv,.txt,.xlsx"
      />

      <div class="sp-upload-box__icon">CSV</div>

      <h2>Arrastrá tu archivo o seleccionalo manualmente</h2>

      <p>
        SheetPilot analiza archivos CSV, TXT o XLSX que vienen mal separados,
        mezclados o con todos los datos en una sola columna.
      </p>

      <button class="sp-btn sp-btn--primary" type="button" data-action="select-file">
        Seleccionar archivo
      </button>
    </section>
  `;
}