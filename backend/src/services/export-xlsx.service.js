// backend/src/services/export-xlsx.service.js
"use strict";

const path = require("path");
const XLSX = require("xlsx");
const { nanoid } = require("nanoid");

const { env } = require("../config/env.config");
const { ensureDir } = require("../utils/file.util");
const { cleanRows } = require("./data-cleaner.service");

function exportXlsxFile(rows = [], columns = [], fileName = "sheetpilot-export") {
  ensureDir(env.EXPORT_DIR);

  const visibleColumns = getVisibleColumns(columns);
  const cleanData = cleanRows(rows);

  const exportRows = cleanData.map((row) => {
    const nextRow = {};

    visibleColumns.forEach((column) => {
      const value =
        row[column.originalName] ??
        row[column.currentName] ??
        "";

      nextRow[column.currentName] = value;
    });

    return nextRow;
  });

  const worksheet = XLSX.utils.json_to_sheet(exportRows);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "SheetPilot");

  const safeFileName = buildExportFileName(fileName, "xlsx");
  const outputPath = path.join(env.EXPORT_DIR, safeFileName);

  XLSX.writeFile(workbook, outputPath);

  return {
    message: "XLSX_EXPORTADO_CORRECTAMENTE",
    fileName: safeFileName,
    path: outputPath,
    rows: exportRows.length,
    columns: visibleColumns.length
  };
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
  exportXlsxFile
};