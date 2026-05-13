// backend/src/middlewares/error.middleware.js
"use strict";

function errorMiddleware(error, req, res, next) {
  console.error("[SheetPilot Error]", error);

  if (error.message === "FORMATO_ARCHIVO_NO_PERMITIDO") {
    return res.status(400).json({
      ok: false,
      message: "FORMATO_ARCHIVO_NO_PERMITIDO"
    });
  }

  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      ok: false,
      message: "ARCHIVO_DEMASIADO_GRANDE"
    });
  }

  return res.status(500).json({
    ok: false,
    message: error.message || "ERROR_INTERNO"
  });
}

module.exports = {
  errorMiddleware
};