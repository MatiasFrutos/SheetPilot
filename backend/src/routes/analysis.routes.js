// backend/src/routes/analysis.routes.js
"use strict";

const express = require("express");
const controller = require("../controllers/analysis.controller");

const router = express.Router();

router.post("/detect", controller.detectAnalysis);
router.post("/from-file", controller.analyzeUploadedFile);

module.exports = router;