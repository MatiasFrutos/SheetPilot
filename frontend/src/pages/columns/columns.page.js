// frontend/src/pages/columns/columns.page.js
"use strict";

import { renderColumnEditor } from "../../components/column-editor/column-editor.js";
import { renderEmptyState, bindEmptyStateEvents } from "../../components/empty-state/empty-state.js";
import { showToast } from "../../components/toast/toast.js";

export function renderColumnsPage(data) {
  if (!data.columns.length) {
    return renderEmptyState(
      "No hay columnas para editar",
      "Cargá y analizá un archivo para poder renombrar, ocultar o mover columnas.",
      "Cargar archivo",
      "/upload"
    );
  }

  return `
    <section class="sp-page sp-columns-page">
      <div class="sp-page-head">
        <span class="sp-kicker">Editor de estructura</span>
        <h2>Editar columnas</h2>
        <p>
          Renombrá, ocultá, eliminá o mové columnas antes de exportar.
        </p>
      </div>

      <section class="sp-panel">
        <div class="sp-panel__head">
          <div>
            <h3>Columnas detectadas</h3>
            <p>Arrastrá para reordenar. Ocultá lo que no quieras exportar.</p>
          </div>

          <div class="sp-actions-row">
            <button class="sp-btn sp-btn--ghost" data-action="add-column">
              Agregar columna
            </button>
            <button class="sp-btn sp-btn--primary" data-action="go-preview">
              Ver vista previa
            </button>
          </div>
        </div>

        ${renderColumnEditor(data.columns)}
      </section>
    </section>
  `;
}

export function bindColumnsEvents() {
  bindEmptyStateEvents();

  document.querySelectorAll("[data-column-name]").forEach((input) => {
    input.addEventListener("input", () => {
      window.SheetPilot.state.updateColumn(input.dataset.columnName, {
        currentName: input.value.trim() || "Sin nombre"
      });
    });
  });

  document.querySelectorAll("[data-action='toggle-column']").forEach((button) => {
    button.addEventListener("click", () => {
      const column = window.SheetPilot.state
        .get()
        .columns.find((item) => item.id === button.dataset.id);

      window.SheetPilot.state.updateColumn(button.dataset.id, {
        visible: column.visible === false
      });

      window.SheetPilot.goTo("/columns");
    });
  });

  document.querySelectorAll("[data-action='delete-column']").forEach((button) => {
    button.addEventListener("click", () => {
      window.SheetPilot.state.removeColumn(button.dataset.id);
      showToast("Columna quitada de la exportación.", "success");
      window.SheetPilot.goTo("/columns");
    });
  });

  const addButton = document.querySelector("[data-action='add-column']");
  const previewButton = document.querySelector("[data-action='go-preview']");

  if (addButton) {
    addButton.addEventListener("click", () => {
      window.SheetPilot.state.addColumn("Nueva columna");
      window.SheetPilot.goTo("/columns");
    });
  }

  if (previewButton) {
    previewButton.addEventListener("click", () => {
      window.SheetPilot.goTo("/preview");
    });
  }

  const sortable = document.getElementById("columns-sortable");

  if (sortable && window.Sortable) {
    window.Sortable.create(sortable, {
      animation: 160,
      handle: ".sp-column-editor__drag",
      onEnd() {
        const ids = Array.from(sortable.querySelectorAll("[data-column-id]")).map((item) => {
          return item.dataset.columnId;
        });

        window.SheetPilot.state.reorderColumns(ids);
      }
    });
  }
}