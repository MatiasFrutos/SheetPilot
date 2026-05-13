// backend/src/services/data-cleaner.service.js
"use strict";

const { cleanTextValue } = require("../utils/text.util");

function cleanRows(rows = []) {
  return rows
    .map((row) => cleanRow(row))
    .filter((row) => {
      return Object.values(row).some((value) => String(value).trim().length > 0);
    });
}

function cleanRow(row = {}) {
  const nextRow = {};

  Object.entries(row).forEach(([key, value]) => {
    nextRow[cleanTextValue(key)] = cleanTextValue(value);
  });

  return nextRow;
}

module.exports = {
  cleanRows,
  cleanRow
};