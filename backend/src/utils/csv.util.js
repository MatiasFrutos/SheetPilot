// backend/src/utils/csv.util.js
"use strict";

function escapeCsvCell(value) {
  const clean = String(value ?? "").replaceAll('"', '""');
  return `"${clean}"`;
}

module.exports = {
  escapeCsvCell
};