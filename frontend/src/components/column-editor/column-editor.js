// frontend/src/components/column-editor/column-editor.js
"use strict";

export function renderColumnEditor(columns = []) {
  if (!columns.length) {
    return `
      <div class="sp-column-editor-empty">
        Todavía no hay columnas detectadas.
      </div>
    `;
  }

  return `
    <div class="sp-column-editor">
      <div class="sp-column-editor__head">
        <span>Orden</span>
        <span>Nombre de columna</span>
        <span>Estado</span>
        <span>Acciones</span>
      </div>

      <div class="sp-column-editor__list" id="columns-sortable">
        ${columns
          .sort((a, b) => a.order - b.order)
          .map((column) => {
            return `
              <div class="sp-column-editor__row" data-column-id="${column.id}">
                <span class="sp-column-editor__drag">☰</span>

                <input
                  class="sp-input"
                  type="text"
                  value="${column.currentName}"
                  data-column-name="${column.id}"
                />

                <span class="sp-badge ${column.visible === false ? "sp-badge--danger" : "sp-badge--success"}">
                  ${column.visible === false ? "Oculta" : "Visible"}
                </span>

                <div class="sp-column-editor__actions">
                  <button class="sp-btn sp-btn--ghost" data-action="toggle-column" data-id="${column.id}">
                    ${column.visible === false ? "Mostrar" : "Ocultar"}
                  </button>
                  <button class="sp-btn sp-btn--danger" data-action="delete-column" data-id="${column.id}">
                    Eliminar
                  </button>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    </div>
  `;
}