// backend/src/routes/files.routes.js
"use strict";

const express = require("express");

const controller = require("../controllers/files.controller");
const { uploadMiddleware } = require("../middlewares/upload.middleware");

const router = express.Router();

router.post("/upload", uploadMiddleware.single("file"), controller.uploadFile);

module.exports = router;