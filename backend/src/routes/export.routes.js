// backend/src/routes/export.routes.js
"use strict";

const express = require("express");
const controller = require("../controllers/export.controller");

const router = express.Router();

router.post("/csv", controller.exportCsv);
router.post("/xlsx", controller.exportXlsx);

module.exports = router;