// backend/src/controllers/files.controller.js
"use strict";

const { ok } = require("../utils/response.util");
const { buildUploadedFilePayload } = require("../services/file-upload.service");

function uploadFile(req, res) {
  if (!req.file) {
    return res.status(400).json({
      ok: false,
      message: "ARCHIVO_REQUERIDO"
    });
  }

  const file = buildUploadedFilePayload(req.file);

  return ok(res, {
    message: "ARCHIVO_CARGADO_CORRECTAMENTE",
    file
  });
}

module.exports = {
  uploadFile
};