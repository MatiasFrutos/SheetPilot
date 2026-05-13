// frontend/src/utils/table.util.js
"use strict";

export function limitRows(rows = [], limit = 20) {
  return rows.slice(0, limit);
}