// backend/src/config/upload.config.js
"use strict";

const path = require("path");
const multer = require("multer");
const { nanoid } = require("nanoid");

const { env } = require("./env.config");
const { ensureDir } = require("../utils/file.util");
const { ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES } = require("../constants/file-types.constants");

ensureDir(env.UPLOAD_DIR);

const storage = multer.diskStorage({
  destination(req, file, callback) {
    callback(null, env.UPLOAD_DIR);
  },

  filename(req, file, callback) {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${nanoid(8)}${ext}`;
    callback(null, safeName);
  }
});

function fileFilter(req, file, callback) {
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;

  const validExtension = ALLOWED_EXTENSIONS.includes(ext);
  const validMime = ALLOWED_MIME_TYPES.includes(mime) || mime === "application/octet-stream";

  if (!validExtension || !validMime) {
    return callback(new Error("FORMATO_ARCHIVO_NO_PERMITIDO"));
  }

  return callback(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.UPLOAD_MAX_SIZE_MB * 1024 * 1024
  }
});

module.exports = {
  upload
};