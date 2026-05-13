// frontend/src/services/file.service.js
"use strict";

export const fileService = {
  readAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("No se pudo leer el archivo."));

      reader.readAsText(file, "UTF-8");
    });
  }
};