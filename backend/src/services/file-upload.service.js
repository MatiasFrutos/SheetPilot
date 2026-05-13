// backend/src/services/file-upload.service.js
"use strict";

const path = require("path");

function buildUploadedFilePayload(file) {
  return {
    fieldName: file.fieldname,
    originalName: file.originalname,
    storedName: file.filename,
    encoding: file.encoding,
    mimeType: file.mimetype,
    size: file.size,
    extension: path.extname(file.originalname).toLowerCase(),
    path: file.path
  };
}

module.exports = {
  buildUploadedFilePayload
};