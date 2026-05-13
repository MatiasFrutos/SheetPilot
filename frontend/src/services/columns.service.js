// frontend/src/services/columns.service.js
"use strict";

export const columnsService = {
  getVisibleColumns(columns) {
    return columns
      .filter((column) => column.visible !== false)
      .sort((a, b) => a.order - b.order);
  },

  normalizeColumnName(value, fallback = "Columna") {
    const clean = String(value || "").trim();
    return clean || fallback;
  }
};