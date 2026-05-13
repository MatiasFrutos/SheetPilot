// backend/src/controllers/health.controller.js
"use strict";

const { ok } = require("../utils/response.util");

function health(req, res) {
  return ok(res, {
    service: "SheetPilot API",
    status: "online",
    timestamp: new Date().toISOString()
  });
}

module.exports = {
  health
};