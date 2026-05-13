// backend/src/controllers/export.controller.js
"use strict";

const path = require("path");

const { ok } = require("../utils/response.util");
const { exportCsvFile } = require("../services/export-csv.service");
const { exportXlsxFile } = require("../services/export-xlsx.service");

function exportCsv(req, res, next) {
  try {
    const { rows, columns, fileName } = req.body;

    if (!Array.isArray(rows) || !Array.isArray(columns)) {
      return res.status(400).json({
        ok: false,
        message: "DATOS_EXPORTACION_REQUERIDOS"
      });
    }

    const result = exportCsvFile(rows, columns, fileName);

    return ok(res, result);
  } catch (error) {
    next(error);
  }
}

function exportXlsx(req, res, next) {
  try {
    const { rows, columns, fileName } = req.body;

    if (!Array.isArray(rows) || !Array.isArray(columns)) {
      return res.status(400).json({
        ok: false,
        message: "DATOS_EXPORTACION_REQUERIDOS"
      });
    }

    const result = exportXlsxFile(rows, columns, fileName);

    return ok(res, result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  exportCsv,
  exportXlsx
};