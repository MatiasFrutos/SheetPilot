// backend/src/routes/index.routes.js
"use strict";

const express = require("express");

const healthRoutes = require("./health.routes");
const filesRoutes = require("./files.routes");
const analysisRoutes = require("./analysis.routes");
const columnsRoutes = require("./columns.routes");
const exportRoutes = require("./export.routes");

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/files", filesRoutes);
router.use("/analysis", analysisRoutes);
router.use("/columns", columnsRoutes);
router.use("/export", exportRoutes);

module.exports = router;