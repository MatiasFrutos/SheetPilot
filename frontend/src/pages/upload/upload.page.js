// frontend/src/pages/upload/upload.page.js
"use strict";

import { renderUploadBox } from "../../components/upload-box/upload-box.js";
import { fileService } from "../../services/file.service.js";
import { analysisService } from "../../services/analysis.service.js";
import { showToast } from "../../components/toast/toast.js";
import { getExtension } from "../../utils/file.util.js";
import { APP_CONFIG } from "../../core/config.js";

export function renderUploadPage() {
  return `
    <section class="sp-page sp-upload-page">
      <div class="sp-page-head">
        <span class="sp-kicker">Carga inicial</span>
        <h2>Cargar archivo</h2>
        <p>
          Subí un archivo CSV, TXT o XLSX. En esta versión frontend demo,
          CSV y TXT se analizan directamente desde el navegador.
        </p>
      </div>

      ${renderUploadBox()}

      <section class="sp-panel">
        <h3>Formato soportado</h3>
        <p>
          Para probar rápido, cargá un CSV donde los datos estén separados por
          punto y coma, coma, barra vertical o tabulación.
        </p>
      </section>
    </section>
  `;
}

export function bindUploadEvents() {
  const input = document.getElementById("file-input");
  const selectButton = document.querySelector('[data-action="select-file"]');
  const dropZone = document.getElementById("drop-zone");

  selectButton.addEventListener("click", () => input.click());

  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    if (file) await processFile(file);
  });

  dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.classList.add("is-dragging");
  });

  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("is-dragging");
  });

  dropZone.addEventListener("drop", async (event) => {
    event.preventDefault();
    dropZone.classList.remove("is-dragging");

    const file = event.dataTransfer.files?.[0];

    if (file) {
      await processFile(file);
    }
  });
}

async function processFile(file) {
  try {
    const extension = getExtension(file.name);

    if (!APP_CONFIG.supportedExtensions.includes(extension)) {
      showToast("Formato no soportado. Usá CSV, TXT o XLSX.", "error");
      return;
    }

    if (extension === ".xlsx") {
      showToast("XLSX queda preparado para backend. Probá CSV/TXT en esta demo frontend.", "info");
      return;
    }

    const text = await fileService.readAsText(file);
    const result = analysisService.analyzeText(text, file);

    window.SheetPilot.state.set({
      ...result,
      processedFiles: window.SheetPilot.state.get().processedFiles + 1
    });

    showToast("Archivo analizado correctamente.", "success");
    window.SheetPilot.goTo("/analysis");
  } catch (error) {
    showToast(error.message || "No se pudo procesar el archivo.", "error");
  }
}