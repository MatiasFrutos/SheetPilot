// frontend/src/core/router.js
"use strict";

export const router = {
  getPath() {
    const hash = window.location.hash.replace("#", "").trim();
    return hash || "/";
  },

  isActive(path) {
    return this.getPath() === path;
  }
};