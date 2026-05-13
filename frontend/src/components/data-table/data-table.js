// frontend/src/components/data-table/data-table.js
"use strict";

import { APP_CONFIG } from "../../core/config.js";

export function renderDataTable(rows = [], columns = [], options = {}) {
  const limit = options.limit || APP_CONFIG.maxPreviewRows;
  const visibleColumns = columns
    .filter((column) => column.visible !== false)
    .sort((a, b) => a.order - b.order);

  const dataRows = rows.slice(0, limit);

  if (!dataRows.length || !visibleColumns.length) {
    return `
      <div class="sp-table-empty">
        No hay datos suficientes para mostrar.
      </div>
    `;
  }

  return `
    <div class="sp-table-wrap">
      <table class="sp-data-table">
        <thead>
          <tr>
            ${visibleColumns.map((column) => {
              return `<th>${column.currentName}</th>`;
            }).join("")}
          </tr>
        </thead>
        <tbody>
          ${dataRows.map((row) => {
            return `
              <tr>
                ${visibleColumns.map((column) => {
                  const value = row[column.originalName] ?? row[column.currentName] ?? "";
                  return `<td>${escapeHtml(value)}</td>`;
                }).join("")}
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}