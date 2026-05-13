// backend/src/routes/columns.routes.js
"use strict";

const express = require("express");
const controller = require("../controllers/columns.controller");

const router = express.Router();

router.post("/update", controller.updateColumns);

module.exports = router;