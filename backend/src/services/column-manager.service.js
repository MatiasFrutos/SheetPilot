// backend/src/services/column-manager.service.js
"use strict";

const { cleanTextValue } = require("../utils/text.util");

function updateColumnStructure(rows = [], columns = []) {
  const normalizedColumns = normalizeColumns(columns);
  const visibleColumns = normalizedColumns.filter((column) => column.visible !== false);

  const normalizedRows = rows.map((row) => {
    const nextRow = {};

    normalizedColumns.forEach((column) => {
      const value =
        row[column.originalName] ??
        row[column.currentName] ??
        row[column.id] ??
        "";

      nextRow[column.currentName] = cleanTextValue(value);
    });

    return nextRow;
  });

  return {
    columns: normalizedColumns,
    visibleColumns,
    rows: normalizedRows,
    exportReady: visibleColumns.length > 0
  };
}

function normalizeColumns(columns) {
  return columns
    .map((column, index) => {
      const currentName = cleanTextValue(column.currentName) || `Columna ${index + 1}`;

      return {
        id: column.id || `col_${index + 1}`,
        originalName: cleanTextValue(column.originalName) || currentName,
        currentName,
        visible: column.visible !== false,
        order: Number(column.order || index + 1),
        added: Boolean(column.added)
      };
    })
    .sort((a, b) => a.order - b.order);
}

module.exports = {
  updateColumnStructure
};