// backend/src/controllers/analysis.controller.js
"use strict";

const { ok } = require("../utils/response.util");
const { analyzeRawText } = require("../services/csv-analyzer.service");
const { readUploadedFile } = require("../services/file-reader.service");

async function detectAnalysis(req, res, next) {
  try {
    const { text, fileName } = req.body;

    if (!text || !String(text).trim()) {
      return res.status(400).json({
        ok: false,
        message: "TEXTO_REQUERIDO"
      });
    }

    const result = analyzeRawText(String(text), {
      fileName: fileName || "manual-input.csv"
    });

    return ok(res, result);
  } catch (error) {
    next(error);
  }
}

async function analyzeUploadedFile(req, res, next) {
  try {
    const { path, originalName } = req.body;

    if (!path) {
      return res.status(400).json({
        ok: false,
        message: "PATH_ARCHIVO_REQUERIDO"
      });
    }

    const content = readUploadedFile(path, originalName);

    const result = analyzeRawText(content.text, {
      fileName: originalName || content.fileName,
      extension: content.extension
    });

    return ok(res, result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  detectAnalysis,
  analyzeUploadedFile
};