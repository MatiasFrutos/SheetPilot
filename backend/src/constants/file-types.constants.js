// backend/src/constants/file-types.constants.js
"use strict";

const ALLOWED_EXTENSIONS = [".csv", ".txt", ".xlsx", ".xls"];

const ALLOWED_MIME_TYPES = [
  "text/csv",
  "text/plain",
  "application/csv",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/octet-stream"
];

module.exports = {
  ALLOWED_EXTENSIONS,
  ALLOWED_MIME_TYPES
};