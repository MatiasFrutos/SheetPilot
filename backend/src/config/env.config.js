// backend/src/config/env.config.js
"use strict";

require("dotenv").config();

function numberEnv(name, fallback) {
  const value = Number(process.env[name]);

  if (Number.isFinite(value)) {
    return value;
  }

  return fallback;
}

function listEnv(name, fallback = []) {
  const raw = process.env[name];

  if (!raw) return fallback;

  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

const env = {
  PORT: numberEnv("PORT", 3000),
  NODE_ENV: process.env.NODE_ENV || "development",
  CORS_ORIGINS: listEnv("CORS_ORIGIN", [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "http://localhost:5173"
  ]),
  UPLOAD_MAX_SIZE_MB: numberEnv("UPLOAD_MAX_SIZE_MB", 15),
  UPLOAD_DIR: process.env.UPLOAD_DIR || "src/storage/uploads",
  EXPORT_DIR: process.env.EXPORT_DIR || "src/storage/exports",
  TEMP_DIR: process.env.TEMP_DIR || "src/storage/temp"
};

module.exports = {
  env
};