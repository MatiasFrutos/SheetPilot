// backend/src/services/export-csv.service.js
"use strict";

const path = require("path");
const { nanoid } = require("nanoid");

const { env } = require("../config/env.config");
const { ensureDir, writeUtf8File } = require("../utils/file.util");
const { cleanRows } = require("./data-cleaner.service");

function exportCsvFile(rows = [], columns = [], fileName = "sheetpilot-export") {
  ensureDir(env.EXPORT_DIR);

  const visibleColumns = getVisibleColumns(columns);
  const cleanData = cleanRows(rows);

  const csv = buildCsv(cleanData, visibleColumns);
  const safeFileName = buildExportFileName(fileName, "csv");
  const outputPath = path.join(env.EXPORT_DIR, safeFileName);

  writeUtf8File(outputPath, csv);

  return {
    message: "CSV_EXPORTADO_CORRECTAMENTE",
    fileName: safeFileName,
    path: outputPath,
    rows: cleanData.length,
    columns: visibleColumns.length
  };
}

function buildCsv(rows, columns) {
  const header = columns.map((column) => csvCell(column.currentName)).join(";");

  const body = rows.map((row) => {
    return columns
      .map((column) => {
        const value =
          row[column.originalName] ??
          row[column.currentName] ??
          "";

        return csvCell(value);
      })
      .join(";");
  });

  return [header, ...body].join("\n");
}

function csvCell(value) {
  const clean = String(value ?? "").replaceAll('"', '""');
  return `"${clean}"`;
}

function getVisibleColumns(columns = []) {
  return columns
    .filter((column) => column.visible !== false)
    .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
}

function buildExportFileName(fileName, extension) {
  const base = String(fileName || "sheetpilot-export")
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase();

  return `${base}-${nanoid(6)}.${extension}`;
}

module.exports = {
  exportCsvFile
};