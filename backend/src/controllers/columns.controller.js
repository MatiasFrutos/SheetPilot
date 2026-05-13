// backend/src/controllers/columns.controller.js
"use strict";

const { ok } = require("../utils/response.util");
const { updateColumnStructure } = require("../services/column-manager.service");

function updateColumns(req, res, next) {
  try {
    const { rows, columns } = req.body;

    if (!Array.isArray(rows)) {
      return res.status(400).json({
        ok: false,
        message: "FILAS_REQUERIDAS"
      });
    }

    if (!Array.isArray(columns)) {
      return res.status(400).json({
        ok: false,
        message: "COLUMNAS_REQUERIDAS"
      });
    }

    const result = updateColumnStructure(rows, columns);

    return ok(res, result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  updateColumns
};