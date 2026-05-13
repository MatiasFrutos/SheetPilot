// backend/src/services/temp-storage.service.js
"use strict";

const fs = require("fs");
const path = require("path");

const { env } = require("../config/env.config");
const { ensureDir } = require("../utils/file.util");

function saveTempJson(name, data) {
  ensureDir(env.TEMP_DIR);

  const filePath = path.join(env.TEMP_DIR, `${name}.json`);

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");

  return filePath;
}

function readTempJson(name) {
  const filePath = path.join(env.TEMP_DIR, `${name}.json`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

module.exports = {
  saveTempJson,
  readTempJson
};