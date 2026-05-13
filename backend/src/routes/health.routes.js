// backend/src/routes/health.routes.js
"use strict";

const express = require("express");
const controller = require("../controllers/health.controller");

const router = express.Router();

router.get("/", controller.health);

module.exports = router;