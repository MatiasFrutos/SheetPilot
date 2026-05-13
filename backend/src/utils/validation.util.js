// backend/src/utils/validation.util.js
"use strict";

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isArray(value) {
  return Array.isArray(value);
}

module.exports = {
  isNonEmptyString,
  isArray
};