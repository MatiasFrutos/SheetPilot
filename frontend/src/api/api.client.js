// frontend/src/api/api.client.js
"use strict";

import { APP_CONFIG } from "../core/config.js";

async function request(path, options = {}) {
  const url = `${APP_CONFIG.apiBaseUrl}${path}`;

  const response = await fetch(url, options);

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.message || "Error de comunicación con el servidor.");
  }

  return data;
}

export const apiClient = {
  get(path) {
    return request(path);
  },

  post(path, body) {
    return request(path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
  },

  upload(path, formData) {
    return request(path, {
      method: "POST",
      body: formData
    });
  }
};