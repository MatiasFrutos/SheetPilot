// backend/src/utils/xlsx.util.js
"use strict";

function safeSheetName(name = "SheetPilot") {
  return String(name)
    .replace(/[\\/?*[\]:]/g, "")
    .slice(0, 31) || "SheetPilot";
}

module.exports = {
  safeSheetName
};