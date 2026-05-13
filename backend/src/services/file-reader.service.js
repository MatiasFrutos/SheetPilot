// backend/src/services/file-reader.service.js
"use strict";

const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");

function readUploadedFile(filePath, originalName = "") {
  const extension = path.extname(originalName || filePath).toLowerCase();

  if (!fs.existsSync(filePath)) {
    throw new Error("ARCHIVO_NO_EXISTE");
  }

  if (extension === ".xlsx" || extension === ".xls") {
    return readExcelFile(filePath, originalName);
  }

  return readTextFile(filePath, originalName);
}

function readTextFile(filePath, originalName = "") {
  const text = fs.readFileSync(filePath, "utf8");

  return {
    fileName: originalName || path.basename(filePath),
    extension: path.extname(originalName || filePath).toLowerCase(),
    text
  };
}

function readExcelFile(filePath, originalName = "") {
  const workbook = XLSX.readFile(filePath);
  const firstSheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[firstSheetName];

  const rows = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: ""
  });

  const text = rows
    .map((row) => {
      return row.join(";");
    })
    .join("\n");

  return {
    fileName: originalName || path.basename(filePath),
    extension: path.extname(originalName || filePath).toLowerCase(),
    text
  };
}

module.exports = {
  readUploadedFile
};