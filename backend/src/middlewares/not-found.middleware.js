// backend/src/middlewares/not-found.middleware.js
"use strict";

function notFoundMiddleware(req, res) {
  return res.status(404).json({
    ok: false,
    message: "RUTA_NO_ENCONTRADA",
    path: req.originalUrl
  });
}

module.exports = {
  notFoundMiddleware
};