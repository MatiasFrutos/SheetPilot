// frontend/src/services/analysis.service.js
"use strict";

import { APP_CONFIG } from "../core/config.js";

const DEFAULT_SEPARATORS = [";", ",", "|", "\t", ":", "  "];

const GENERIC_COLUMN_NAMES = [
  "Nombre",
  "CUIT",
  "Email",
  "Telefono",
  "Direccion",
  "Localidad",
  "Provincia",
  "Estado",
  "Observacion",
  "Fecha",
  "Importe",
  "Referencia",
  "Extra 1",
  "Extra 2",
  "Extra 3",
  "Extra 4",
  "Extra 5"
];

const HEADER_KEYWORDS = [
  "nombre",
  "cliente",
  "razon",
  "razón",
  "empresa",
  "cuit",
  "dni",
  "documento",
  "email",
  "correo",
  "mail",
  "telefono",
  "teléfono",
  "celular",
  "direccion",
  "dirección",
  "domicilio",
  "localidad",
  "ciudad",
  "provincia",
  "estado",
  "observacion",
  "observación",
  "comentario",
  "nota",
  "fecha",
  "importe",
  "total",
  "precio",
  "monto",
  "factura",
  "referencia"
];

export const analysisService = {
  analyzeText(text, file) {
    const originalText = String(text || "");

    const normalizedText = normalizeInputText(originalText);

    if (!normalizedText.trim()) {
      throw new Error("El archivo está vacío.");
    }

    const sourceLines = originalText.replace(/\r/g, "").split("\n");

    const lines = normalizedText
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length);

    if (!lines.length) {
      throw new Error("No se encontraron filas válidas.");
    }

    const separatorData = detectSeparator(lines);
    const parsedRows = parseRows(lines, separatorData.separator);
    const normalizedRows = normalizeRowLengths(parsedRows);
    const headerInfo = analyzeHeader(normalizedRows);
    const columns = createColumns(normalizedRows, headerInfo);
    const analyzedRows = toObjects(normalizedRows, columns, headerInfo);
    const quality = analyzeDataQuality(analyzedRows, columns);
    const problems = detectProblems({
      originalText,
      sourceLines,
      lines,
      parsedRows: normalizedRows,
      analyzedRows,
      columns,
      separatorData,
      headerInfo,
      quality
    });

    return {
      uploadedFile: {
        name: file?.name || "archivo.csv",
        size: file?.size || originalText.length,
        type: file?.type || "text/plain",
        extension: getExtension(file?.name || "")
      },
      rawRows: lines,
      analyzedRows,
      columns,
      analysis: {
        rowsDetected: analyzedRows.length,
        columnsDetected: columns.length,
        detectedSeparator: separatorData.separator,
        detectedSeparatorLabel: separatorData.label,
        detectedSeparatorKey: separatorData.key,
        hasSingleColumnIssue: separatorData.hasSingleColumnIssue,
        emptyRows: sourceLines.filter((line) => !String(line || "").trim()).length,
        confidence: separatorData.confidence,
        headerDetected: headerInfo.hasHeader,
        headerStrategy: headerInfo.strategy,
        maxColumnsDetected: getMaxColumns(normalizedRows),
        minColumnsDetected: getMinColumns(normalizedRows),
        inconsistentRows: quality.inconsistentRows,
        incompleteRows: quality.incompleteRows,
        duplicateRows: quality.duplicateRows,
        emptyCells: quality.emptyCells,
        problems,
        summary: buildAnalysisSummary({
          separatorData,
          columns,
          analyzedRows,
          problems,
          quality,
          headerInfo
        })
      },
      exportReady: analyzedRows.length > 0 && columns.length > 0
    };
  }
};

function normalizeInputText(text) {
  return String(text || "")
    .replace(/\uFEFF/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .trim();
}

function detectSeparator(lines) {
  const sample = lines.slice(0, 50);
  const separators = Array.isArray(APP_CONFIG?.separators) && APP_CONFIG.separators.length
    ? APP_CONFIG.separators
    : DEFAULT_SEPARATORS;

  const candidates = separators.map((separator) => {
    const counts = sample.map((line) => splitLine(line, separator).length);

    const max = Math.max(...counts);
    const min = Math.min(...counts);
    const average = counts.reduce((acc, value) => acc + value, 0) / counts.length;
    const usefulRows = counts.filter((value) => value > 1).length;
    const singleColumnRows = counts.filter((value) => value === 1).length;
    const mostRepeatedCount = getMostRepeatedNumber(counts);
    const consistency = counts.filter((value) => value === mostRepeatedCount).length;
    const variation = max - min;

    const score =
      max * 14 +
      average * 8 +
      usefulRows * 12 +
      consistency * 6 -
      variation * 5 -
      singleColumnRows * 2;

    return {
      separator,
      key: getSeparatorKey(separator),
      label: getSeparatorLabel(separator),
      max,
      min,
      average,
      usefulRows,
      singleColumnRows,
      consistency,
      mostRepeatedCount,
      variation,
      score
    };
  });

  const best = candidates.sort((a, b) => b.score - a.score)[0];

  const confidenceBase = best.score;
  const confidencePenalty = best.variation > 0 ? best.variation * 5 : 0;
  const confidence = Math.min(Math.max(Math.round(confidenceBase - confidencePenalty), 1), 100);

  return {
    separator: best.separator,
    key: best.key,
    label: best.label,
    hasSingleColumnIssue: best.max > 1,
    confidence,
    stats: {
      maxColumns: best.max,
      minColumns: best.min,
      averageColumns: Number(best.average.toFixed(2)),
      usefulRows: best.usefulRows,
      singleColumnRows: best.singleColumnRows,
      consistency: best.consistency,
      variation: best.variation
    },
    candidates
  };
}

function parseRows(lines, separator) {
  return lines.map((line) => {
    return splitLine(line, separator).map((value) => cleanValue(value));
  });
}

function splitLine(line, separator) {
  let text = String(line || "").trim();

  text = unwrapFullQuotedLine(text, separator);

  if (separator === "  ") {
    return text.split(/\s{2,}/g);
  }

  const result = [];
  let current = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"' && nextChar === '"') {
      current += '"';
      i += 1;
      continue;
    }

    if (char === '"') {
      insideQuotes = !insideQuotes;
      continue;
    }

    if (char === separator && !insideQuotes) {
      result.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  result.push(current);

  return result;
}

function unwrapFullQuotedLine(line, separator) {
  const text = String(line || "").trim();

  if (text.length < 2) {
    return text;
  }

  const startsWithQuote = text.startsWith('"');
  const endsWithQuote = text.endsWith('"');

  if (!startsWithQuote || !endsWithQuote) {
    return text;
  }

  const inner = text.slice(1, -1);

  if (!inner.includes(separator)) {
    return text;
  }

  return inner;
}

function cleanValue(value) {
  return String(value ?? "")
    .trim()
    .replace(/\uFEFF/g, "")
    .replace(/^"|"$/g, "")
    .replaceAll('""', '"')
    .replace(/[ ]{2,}/g, " ")
    .trim();
}

function normalizeRowLengths(rows) {
  const maxColumns = getMaxColumns(rows);

  return rows.map((row) => {
    const normalized = [...row];

    while (normalized.length < maxColumns) {
      normalized.push("");
    }

    return normalized;
  });
}

function analyzeHeader(rows) {
  const firstRow = rows[0] || [];
  const maxColumns = getMaxColumns(rows);

  const firstRowHasOnlyOneColumn = firstRow.filter((cell) => String(cell || "").trim()).length === 1;
  const dataHasMoreColumns = maxColumns > firstRow.length || maxColumns > 1;
  const firstRowText = firstRow.join(" ").toLowerCase();

  if (firstRowHasOnlyOneColumn && dataHasMoreColumns) {
    return {
      hasHeader: true,
      strategy: "single-column-title",
      shouldSkipFirstRow: true,
      reason: "La primera fila parece ser un título general y las filas siguientes contienen más columnas."
    };
  }

  const keywordMatches = HEADER_KEYWORDS.filter((keyword) => {
    return firstRowText.includes(keyword);
  }).length;

  const textCells = firstRow.filter((cell) => hasLetters(cell)).length;
  const numericCells = firstRow.filter((cell) => isNumericLike(cell)).length;
  const emailCells = firstRow.filter((cell) => isEmail(cell)).length;
  const phoneCells = firstRow.filter((cell) => isPhoneLike(cell)).length;
  const cuitCells = firstRow.filter((cell) => isCuitLike(cell)).length;

  const looksLikeHeader =
    firstRow.length === maxColumns &&
    textCells >= Math.max(1, Math.ceil(firstRow.length * 0.45)) &&
    numericCells === 0 &&
    emailCells === 0 &&
    phoneCells === 0 &&
    cuitCells === 0;

  const hasHeaderKeywords = keywordMatches > 0;

  if (hasHeaderKeywords || looksLikeHeader) {
    return {
      hasHeader: true,
      strategy: hasHeaderKeywords ? "keyword-header" : "text-header",
      shouldSkipFirstRow: true,
      reason: "La primera fila parece contener nombres de columnas."
    };
  }

  return {
    hasHeader: false,
    strategy: "generated-columns",
    shouldSkipFirstRow: false,
    reason: "No se detectó encabezado confiable. Se generan columnas automáticas."
  };
}

function createColumns(rows, headerInfo) {
  const firstRow = rows[0] || [];
  const maxColumns = getMaxColumns(rows);

  if (!headerInfo.hasHeader || headerInfo.strategy === "single-column-title") {
    return createSmartGenericColumns(rows, maxColumns);
  }

  return Array.from({ length: maxColumns }).map((_, index) => {
    const rawName = firstRow[index] || `Columna ${index + 1}`;
    const safeName = normalizeColumnName(rawName, index);

    return {
      id: `col_${index + 1}`,
      originalName: safeName,
      currentName: safeName,
      visible: true,
      order: index + 1,
      added: false,
      detectedType: detectColumnType(rows.slice(1).map((row) => row[index])),
      quality: analyzeColumnQuality(rows.slice(1).map((row) => row[index]))
    };
  });
}

function createSmartGenericColumns(rows, total) {
  const dataRows = rows.slice(0, 30);
  const inferredTypes = Array.from({ length: total }).map((_, index) => {
    return detectColumnType(dataRows.map((row) => row[index]));
  });

  const usedNames = new Set();

  return Array.from({ length: total }).map((_, index) => {
    const detectedType = inferredTypes[index];
    const suggestedName = getSuggestedColumnName(detectedType, index, usedNames);
    usedNames.add(suggestedName.toLowerCase());

    return {
      id: `col_${index + 1}`,
      originalName: suggestedName,
      currentName: suggestedName,
      visible: true,
      order: index + 1,
      added: false,
      detectedType,
      quality: analyzeColumnQuality(dataRows.map((row) => row[index]))
    };
  });
}

function getSuggestedColumnName(type, index, usedNames) {
  const typeMap = {
    email: "Email",
    cuit: "CUIT",
    phone: "Telefono",
    date: "Fecha",
    money: "Importe",
    number: "Numero",
    url: "URL",
    status: "Estado",
    address: "Direccion",
    province: "Provincia",
    city: "Localidad",
    text: GENERIC_COLUMN_NAMES[index] || `Columna ${index + 1}`,
    empty: GENERIC_COLUMN_NAMES[index] || `Columna ${index + 1}`
  };

  let baseName = typeMap[type] || GENERIC_COLUMN_NAMES[index] || `Columna ${index + 1}`;

  if (!usedNames.has(baseName.toLowerCase())) {
    return baseName;
  }

  let counter = 2;
  let nextName = `${baseName} ${counter}`;

  while (usedNames.has(nextName.toLowerCase())) {
    counter += 1;
    nextName = `${baseName} ${counter}`;
  }

  return nextName;
}

function normalizeColumnName(value, index) {
  const clean = cleanValue(value);

  if (!clean) {
    return `Columna ${index + 1}`;
  }

  return clean;
}

function toObjects(rows, columns, headerInfo) {
  const dataRows = headerInfo.shouldSkipFirstRow ? rows.slice(1) : rows;

  return dataRows
    .filter((row) => {
      return row.some((cell) => String(cell || "").trim().length > 0);
    })
    .map((row, rowIndex) => {
      const object = {
        __rowNumber: rowIndex + 1
      };

      columns.forEach((column, index) => {
        object[column.originalName] = row[index] || "";
      });

      return object;
    });
}

function analyzeDataQuality(rows, columns) {
  const visibleColumns = columns.filter((column) => column.visible !== false);
  const expectedColumns = visibleColumns.length;

  let emptyCells = 0;
  let incompleteRows = 0;
  let inconsistentRows = 0;

  const rowSignatures = new Map();
  let duplicateRows = 0;

  rows.forEach((row) => {
    const values = visibleColumns.map((column) => {
      return cleanValue(row[column.originalName] ?? row[column.currentName] ?? "");
    });

    const filledValues = values.filter((value) => value.length > 0);

    emptyCells += values.filter((value) => !value).length;

    if (filledValues.length > 0 && filledValues.length < expectedColumns) {
      incompleteRows += 1;
    }

    if (values.length !== expectedColumns) {
      inconsistentRows += 1;
    }

    const signature = values.join("|").toLowerCase();

    if (signature && rowSignatures.has(signature)) {
      duplicateRows += 1;
    } else {
      rowSignatures.set(signature, true);
    }
  });

  return {
    emptyCells,
    incompleteRows,
    inconsistentRows,
    duplicateRows
  };
}

function analyzeColumnQuality(values) {
  const cleanValues = values.map((value) => cleanValue(value));
  const filled = cleanValues.filter((value) => value.length > 0);
  const empty = cleanValues.length - filled.length;
  const unique = new Set(filled.map((value) => value.toLowerCase())).size;

  return {
    total: cleanValues.length,
    filled: filled.length,
    empty,
    unique,
    emptyPercentage: cleanValues.length ? Math.round((empty / cleanValues.length) * 100) : 0
  };
}

function detectProblems(context) {
  const {
    originalText,
    sourceLines,
    parsedRows,
    analyzedRows,
    columns,
    separatorData,
    headerInfo,
    quality
  } = context;

  const problems = [];

  if (separatorData.hasSingleColumnIssue) {
    problems.push({
      code: "SINGLE_COLUMN_SPLIT_DETECTED",
      level: "success",
      title: "Datos separables detectados",
      message: `Se detectó que el archivo puede separarse usando ${separatorData.label}.`,
      suggestion: "Revisá la vista previa y confirmá si las columnas quedaron correctamente distribuidas."
    });
  }

  if (separatorData.confidence < 45) {
    problems.push({
      code: "LOW_SEPARATOR_CONFIDENCE",
      level: "warning",
      title: "Separador con baja confianza",
      message: `El separador detectado tiene una confianza de ${separatorData.confidence}%.`,
      suggestion: "Revisá si el archivo usa otro separador o si mezcla varios formatos."
    });
  }

  if (headerInfo.strategy === "single-column-title") {
    problems.push({
      code: "SINGLE_HEADER_WITH_MULTIPLE_DATA_COLUMNS",
      level: "info",
      title: "Encabezado de una sola columna",
      message: "La primera fila parece ser un título general, pero las filas siguientes tienen múltiples datos.",
      suggestion: "SheetPilot generó nombres automáticos de columnas para poder ordenar el archivo."
    });
  }

  if (quality.incompleteRows > 0) {
    problems.push({
      code: "INCOMPLETE_ROWS",
      level: "warning",
      title: "Filas incompletas",
      message: `Se detectaron ${quality.incompleteRows} filas con campos vacíos.`,
      suggestion: "Revisá si faltan datos como email, teléfono, CUIT o dirección."
    });
  }

  if (quality.duplicateRows > 0) {
    problems.push({
      code: "DUPLICATE_ROWS",
      level: "warning",
      title: "Filas duplicadas",
      message: `Se detectaron ${quality.duplicateRows} filas aparentemente duplicadas.`,
      suggestion: "Validá si son registros repetidos antes de exportar."
    });
  }

  if (quality.emptyCells > 0) {
    problems.push({
      code: "EMPTY_CELLS",
      level: "info",
      title: "Celdas vacías",
      message: `Se detectaron ${quality.emptyCells} celdas vacías en el archivo.`,
      suggestion: "Podés completar esos datos luego en Excel o eliminar columnas innecesarias."
    });
  }

  const emptyRows = sourceLines.filter((line) => !String(line || "").trim()).length;

  if (emptyRows > 0) {
    problems.push({
      code: "EMPTY_ROWS",
      level: "info",
      title: "Filas vacías",
      message: `Se encontraron ${emptyRows} filas vacías.`,
      suggestion: "Las filas vacías fueron ignoradas durante el análisis."
    });
  }

  const maxColumns = getMaxColumns(parsedRows);
  const minColumns = getMinColumns(parsedRows);

  if (maxColumns !== minColumns && minColumns > 0) {
    problems.push({
      code: "INCONSISTENT_COLUMN_COUNT",
      level: "warning",
      title: "Cantidad de columnas variable",
      message: `Algunas filas tienen ${minColumns} columnas y otras hasta ${maxColumns}.`,
      suggestion: "Puede haber separadores dentro de textos, comillas mal cerradas o registros incompletos."
    });
  }

  const quotedLineIssues = detectQuotedLineIssues(sourceLines);

  if (quotedLineIssues > 0) {
    problems.push({
      code: "QUOTED_LINES_DETECTED",
      level: "info",
      title: "Filas encerradas entre comillas",
      message: `Se detectaron ${quotedLineIssues} filas completas encerradas entre comillas.`,
      suggestion: "SheetPilot quitó las comillas externas para poder separar correctamente los datos."
    });
  }

  const possibleEncodingIssue = hasEncodingProblems(originalText);

  if (possibleEncodingIssue) {
    problems.push({
      code: "POSSIBLE_ENCODING_ISSUE",
      level: "warning",
      title: "Posible problema de codificación",
      message: "Se detectaron caracteres extraños que podrían venir de una mala codificación.",
      suggestion: "Si ves símbolos raros, exportá el archivo original como UTF-8 y volvé a cargarlo."
    });
  }

  const emailProblems = detectEmailProblems(analyzedRows, columns);

  if (emailProblems.invalid > 0) {
    problems.push({
      code: "INVALID_EMAILS",
      level: "warning",
      title: "Emails inválidos",
      message: `Se detectaron ${emailProblems.invalid} emails con formato dudoso.`,
      suggestion: "Revisá la columna de email antes de usar el archivo para comunicaciones."
    });
  }

  const cuitProblems = detectCuitProblems(analyzedRows, columns);

  if (cuitProblems.invalid > 0) {
    problems.push({
      code: "INVALID_CUITS",
      level: "warning",
      title: "CUIT/DNI con formato dudoso",
      message: `Se detectaron ${cuitProblems.invalid} valores fiscales con formato incompleto o extraño.`,
      suggestion: "Validá esos datos si el archivo se usará para facturación o administración."
    });
  }

  if (!analyzedRows.length) {
    problems.push({
      code: "NO_DATA_ROWS",
      level: "danger",
      title: "Sin filas útiles",
      message: "El archivo no tiene filas de datos luego del encabezado.",
      suggestion: "Verificá si el archivo cargado contiene información real."
    });
  }

  if (!columns.length) {
    problems.push({
      code: "NO_COLUMNS",
      level: "danger",
      title: "Sin columnas detectadas",
      message: "No se pudieron detectar columnas útiles.",
      suggestion: "Revisá el separador o el formato del archivo original."
    });
  }

  return problems;
}

function buildAnalysisSummary({ separatorData, columns, analyzedRows, problems, quality, headerInfo }) {
  const warnings = problems.filter((problem) => problem.level === "warning").length;
  const danger = problems.filter((problem) => problem.level === "danger").length;

  if (danger > 0) {
    return `Se detectaron problemas críticos. Revisá el archivo antes de exportar.`;
  }

  if (warnings > 0) {
    return `El archivo fue analizado con ${warnings} advertencia(s). Separador detectado: ${separatorData.label}.`;
  }

  return `El archivo fue analizado correctamente. Se detectaron ${analyzedRows.length} filas y ${columns.length} columnas usando ${separatorData.label}. Encabezado: ${headerInfo.hasHeader ? "sí" : "generado automáticamente"}. Celdas vacías: ${quality.emptyCells}.`;
}

function detectColumnType(values) {
  const cleanValues = values
    .map((value) => cleanValue(value))
    .filter((value) => value.length > 0)
    .slice(0, 50);

  if (!cleanValues.length) {
    return "empty";
  }

  const counters = {
    email: 0,
    cuit: 0,
    phone: 0,
    date: 0,
    money: 0,
    number: 0,
    url: 0,
    status: 0,
    address: 0,
    province: 0,
    city: 0
  };

  cleanValues.forEach((value) => {
    if (isEmail(value)) counters.email += 1;
    if (isCuitLike(value)) counters.cuit += 1;
    if (isPhoneLike(value)) counters.phone += 1;
    if (isDateLike(value)) counters.date += 1;
    if (isMoneyLike(value)) counters.money += 1;
    if (isNumericLike(value)) counters.number += 1;
    if (isUrlLike(value)) counters.url += 1;
    if (isStatusLike(value)) counters.status += 1;
    if (isAddressLike(value)) counters.address += 1;
    if (isProvinceLike(value)) counters.province += 1;
    if (isCityLike(value)) counters.city += 1;
  });

  const threshold = Math.max(1, Math.ceil(cleanValues.length * 0.6));

  const priority = [
    "email",
    "cuit",
    "phone",
    "date",
    "money",
    "url",
    "status",
    "address",
    "province",
    "city",
    "number"
  ];

  for (const type of priority) {
    if (counters[type] >= threshold) {
      return type;
    }
  }

  return "text";
}

function detectEmailProblems(rows, columns) {
  const emailColumns = columns.filter((column) => {
    const name = `${column.currentName} ${column.originalName}`.toLowerCase();
    return name.includes("email") || name.includes("correo") || name.includes("mail") || column.detectedType === "email";
  });

  let invalid = 0;
  let total = 0;

  emailColumns.forEach((column) => {
    rows.forEach((row) => {
      const value = cleanValue(row[column.originalName] ?? row[column.currentName] ?? "");

      if (!value) return;

      total += 1;

      if (!isEmail(value)) {
        invalid += 1;
      }
    });
  });

  return {
    total,
    invalid
  };
}

function detectCuitProblems(rows, columns) {
  const cuitColumns = columns.filter((column) => {
    const name = `${column.currentName} ${column.originalName}`.toLowerCase();
    return name.includes("cuit") || name.includes("dni") || name.includes("documento") || column.detectedType === "cuit";
  });

  let invalid = 0;
  let total = 0;

  cuitColumns.forEach((column) => {
    rows.forEach((row) => {
      const value = cleanValue(row[column.originalName] ?? row[column.currentName] ?? "");

      if (!value) return;

      total += 1;

      if (!isCuitLike(value)) {
        invalid += 1;
      }
    });
  });

  return {
    total,
    invalid
  };
}

function detectQuotedLineIssues(lines) {
  return lines.filter((line) => {
    const text = String(line || "").trim();
    return text.startsWith('"') && text.endsWith('"') && text.length > 2;
  }).length;
}

function hasEncodingProblems(text) {
  return /�|Ã|Â|â€™|â€œ|â€/.test(String(text || ""));
}

function hasLetters(value) {
  return /[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(String(value || ""));
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

function isCuitLike(value) {
  const clean = String(value || "").replace(/\D/g, "");
  return clean.length === 8 || clean.length === 11;
}

function isPhoneLike(value) {
  const clean = String(value || "").replace(/\D/g, "");
  return clean.length >= 8 && clean.length <= 15;
}

function isDateLike(value) {
  const text = String(value || "").trim();

  return (
    /^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(text) ||
    /^\d{4}[/-]\d{1,2}[/-]\d{1,2}$/.test(text)
  );
}

function isMoneyLike(value) {
  const text = String(value || "").trim();

  return (
    /^\$?\s?\d{1,3}(\.\d{3})*(,\d{2})?$/.test(text) ||
    /^\$?\s?\d+(\.\d{2})?$/.test(text) ||
    /ars|usd|\$/.test(text.toLowerCase())
  );
}

function isNumericLike(value) {
  const text = String(value || "").trim();

  if (!text) return false;

  return /^-?\d+([.,]\d+)?$/.test(text);
}

function isUrlLike(value) {
  return /^(https?:\/\/|www\.)/i.test(String(value || "").trim());
}

function isStatusLike(value) {
  return /^(activo|inactivo|pendiente|aprobado|rechazado|pagado|impago|cancelado|finalizado|abierto|cerrado)$/i.test(String(value || "").trim());
}

function isAddressLike(value) {
  const text = String(value || "").toLowerCase();

  return /(av|avenida|calle|ruta|rivadavia|san martin|belgrano|mitre|sarmiento|moreno|piso|km|lote|parque industrial)/i.test(text);
}

function isProvinceLike(value) {
  const text = String(value || "").trim().toLowerCase();

  const provinces = [
    "buenos aires",
    "cordoba",
    "córdoba",
    "santa fe",
    "mendoza",
    "salta",
    "tucuman",
    "tucumán",
    "neuquen",
    "neuquén",
    "corrientes",
    "misiones",
    "formosa",
    "chaco",
    "san luis",
    "san juan",
    "la rioja",
    "catamarca",
    "jujuy",
    "rio negro",
    "río negro",
    "chubut",
    "santa cruz",
    "tierra del fuego",
    "entre rios",
    "entre ríos",
    "la pampa",
    "santiago del estero"
  ];

  return provinces.includes(text);
}

function isCityLike(value) {
  const text = String(value || "").trim().toLowerCase();

  const cities = [
    "caba",
    "capital federal",
    "rosario",
    "cordoba",
    "córdoba",
    "mendoza",
    "la plata",
    "mar del plata",
    "san miguel",
    "pilar",
    "avellaneda",
    "quilmes",
    "moron",
    "morón",
    "pergamino",
    "campana",
    "neuquen",
    "neuquén",
    "salta",
    "tucuman",
    "tucumán"
  ];

  return cities.includes(text);
}

function getMaxColumns(rows) {
  if (!rows.length) return 0;
  return Math.max(...rows.map((row) => row.length));
}

function getMinColumns(rows) {
  if (!rows.length) return 0;
  return Math.min(...rows.map((row) => row.length));
}

function getMostRepeatedNumber(numbers) {
  const map = new Map();

  numbers.forEach((number) => {
    map.set(number, (map.get(number) || 0) + 1);
  });

  let selected = numbers[0];
  let selectedCount = 0;

  map.forEach((count, number) => {
    if (count > selectedCount) {
      selected = number;
      selectedCount = count;
    }
  });

  return selected;
}

function getSeparatorKey(separator) {
  const map = {
    ";": "semicolon",
    ",": "comma",
    "|": "pipe",
    "\t": "tab",
    ":": "colon",
    "  ": "multi_space"
  };

  return map[separator] || "custom";
}

function getSeparatorLabel(separator) {
  const map = {
    ";": "Punto y coma (;)",
    ",": "Coma (,)",
    "|": "Barra vertical (|)",
    "\t": "Tabulación",
    ":": "Dos puntos (:)",
    "  ": "Espacios múltiples"
  };

  return map[separator] || separator;
}

function getExtension(fileName = "") {
  const index = String(fileName).lastIndexOf(".");
  return index >= 0 ? String(fileName).slice(index).toLowerCase() : "";
}