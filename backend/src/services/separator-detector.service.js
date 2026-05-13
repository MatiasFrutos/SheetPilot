// backend/src/services/separator-detector.service.js
"use strict";

const { SEPARATORS } = require("../constants/separators.constants");

function detectSeparator(lines = []) {
  const sample = lines.slice(0, 30);

  if (!sample.length) {
    throw new Error("SIN_LINEAS_PARA_ANALIZAR");
  }

  const candidates = SEPARATORS.map((separator) => {
    const counts = sample.map((line) => countColumns(line, separator.value));
    const max = Math.max(...counts);
    const min = Math.min(...counts);
    const average = counts.reduce((acc, value) => acc + value, 0) / counts.length;
    const consistency = counts.filter((value) => value === max).length;
    const usefulRows = counts.filter((value) => value > 1).length;

    const score =
      max * 12 +
      average * 8 +
      consistency * 4 +
      usefulRows * 6 -
      Math.abs(max - min) * 3;

    return {
      ...separator,
      max,
      min,
      average,
      consistency,
      usefulRows,
      score
    };
  });

  const best = candidates.sort((a, b) => b.score - a.score)[0];

  return {
    key: best.key,
    separator: best.value,
    label: best.label,
    confidence: Math.max(1, Math.min(100, Math.round(best.score))),
    hasSingleColumnIssue: best.max > 1,
    stats: {
      maxColumns: best.max,
      minColumns: best.min,
      averageColumns: Number(best.average.toFixed(2)),
      usefulRows: best.usefulRows
    }
  };
}

function countColumns(line, separator) {
  if (separator === "  ") {
    return String(line).split(/\s{2,}/g).length;
  }

  return String(line).split(separator).length;
}

module.exports = {
  detectSeparator
};