// backend/src/utils/text.util.js
"use strict";

function cleanTextValue(value) {
  return String(value ?? "")
    .replace(/\uFEFF/g, "")
    .replace(/\r/g, "")
    .replace(/\t/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^"|"$/g, "");
}

module.exports = {
  cleanTextValue
};