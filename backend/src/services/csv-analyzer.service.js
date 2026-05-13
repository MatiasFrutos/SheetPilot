// backend/src/services/csv-analyzer.service.js
"use strict";

const { detectSeparator } = require("./separator-detector.service");
const { cleanTextValue } = require("../utils/text.util");
const { FILE_STATUS } = require("../constants/file-status.constants");

function analyzeRawText(text, options = {}) {
  const fileName = options.fileName || "archivo.csv";

  const normalizedText = String(text || "")
    .replace(/\r/g, "")
    .trim();

  if (!normalizedText) {
    throw new Error("ARCHIVO_VACIO");
  }

  const allLines = normalizedText.split("\n");
  const lines = allLines.filter((line) => line.trim().length > 0);
  const emptyRows = allLines.length - lines.length;

  const separatorResult = detectSeparator(lines);
  const parsedRows = parseRows(lines, separatorResult.separator);

  const columns = buildColumns(parsedRows);
  const analyzedRows = buildObjects(parsedRows, columns);

  return {
    status: FILE_STATUS.ANALYZED,
    fileName,
    rawRows: lines,
    analyzedRows,
    columns,
    analysis: {
      rowsDetected: analyzedRows.length,
      columnsDetected: columns.length,
      detectedSeparator: separatorResult.separator,
      detectedSeparatorKey: separatorResult.key,
      detectedSeparatorLabel: separatorResult.label,
      hasSingleColumnIssue: separatorResult.hasSingleColumnIssue,
      confidence: separatorResult.confidence,
      emptyRows,
      issues: buildIssues({
        columns,
        emptyRows,
        separatorResult,
        analyzedRows
      })
    },
    exportReady: true
  };
}

function parseRows(lines, separator) {
  return lines.map((line) => {
    if (separator === "  ") {
      return line
        .split(/\s{2,}/g)
        .map((value) => cleanTextValue(value));
    }

    return line
      .split(separator)
      .map((value) => cleanTextValue(value));
  });
}

function buildColumns(rows) {
  const firstRow = rows[0] || [];

  const hasHeader = firstRow.some((cell) => {
    return /[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(String(cell));
  });

  const source = hasHeader
    ? firstRow
    : firstRow.map((_, index) => `Columna ${index + 1}`);

  return source.map((name, index) => {
    const safeName = cleanTextValue(name) || `Columna ${index + 1}`;

    return {
      id: `col_${index + 1}`,
      originalName: safeName,
      currentName: safeName,
      visible: true,
      order: index + 1,
      added: false
    };
  });
}

function buildObjects(rows, columns) {
  const dataRows = rows.slice(1);

  return dataRows.map((row) => {
    const object = {};

    columns.forEach((column, index) => {
      object[column.originalName] = row[index] || "";
    });

    return object;
  });
}

function buildIssues({ columns, emptyRows, separatorResult, analyzedRows }) {
  const issues = [];

  if (separatorResult.hasSingleColumnIssue) {
    issues.push({
      type: "SINGLE_COLUMN_SPLIT",
      level: "info",
      message: "El archivo parece tener datos separables dentro de una columna."
    });
  }

  if (emptyRows > 0) {
    issues.push({
      type: "EMPTY_ROWS",
      level: "warning",
      message: `Se detectaron ${emptyRows} filas vacías.`
    });
  }

  const unnamedColumns = columns.filter((column) => {
    return !column.currentName || /^columna\s+\d+$/i.test(column.currentName);
  });

  if (unnamedColumns.length > 0) {
    issues.push({
      type: "UNNAMED_COLUMNS",
      level: "warning",
      message: `Hay ${unnamedColumns.length} columnas con nombres genéricos.`
    });
  }

  if (!analyzedRows.length) {
    issues.push({
      type: "NO_DATA_ROWS",
      level: "warning",
      message: "El archivo solo parece tener encabezados o no contiene filas útiles."
    });
  }

  return issues;
}

module.exports = {
  analyzeRawText
};