// frontend/src/services/export.service.js
"use strict";

import { columnsService } from "./columns.service.js";

export const exportService = {
  downloadCsv(rows, columns, fileName = "sheetpilot-export.csv") {
    const visibleColumns = columnsService.getVisibleColumns(columns);

    const header = visibleColumns.map((column) => csvCell(column.currentName)).join(";");

    const body = rows.map((row) => {
      return visibleColumns
        .map((column) => {
          const value = row[column.originalName] ?? row[column.currentName] ?? "";
          return csvCell(value);
        })
        .join(";");
    });

    const csv = [header, ...body].join("\n");
    downloadBlob(csv, fileName, "text/csv;charset=utf-8;");
  },

  downloadXlsxFallback(rows, columns) {
    const visibleColumns = columnsService.getVisibleColumns(columns);

    const html = `
      <table>
        <thead>
          <tr>
            ${visibleColumns.map((column) => `<th>${column.currentName}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${rows.map((row) => {
            return `
              <tr>
                ${visibleColumns.map((column) => {
                  const value = row[column.originalName] ?? row[column.currentName] ?? "";
                  return `<td>${String(value).replaceAll("<", "&lt;")}</td>`;
                }).join("")}
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    `;

    downloadBlob(html, "sheetpilot-export.xls", "application/vnd.ms-excel");
  }
};

function csvCell(value) {
  const clean = String(value ?? "").replaceAll('"', '""');
  return `"${clean}"`;
}

function downloadBlob(content, fileName, mimeType) {
  const blob = new Blob([content], {
    type: mimeType
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.click();

  URL.revokeObjectURL(url);
}