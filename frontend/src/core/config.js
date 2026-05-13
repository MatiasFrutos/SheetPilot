// frontend/src/core/config.js
"use strict";

export const APP_CONFIG = {
  name: "SheetPilot",
  version: "1.0.0",
  apiBaseUrl: "http://localhost:3000/api",
  maxPreviewRows: 20,
  supportedExtensions: [".csv", ".txt", ".xlsx"],
  separators: [";", ",", "|", "\t", ":", "  "]
};