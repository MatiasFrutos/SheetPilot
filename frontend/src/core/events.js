// frontend/src/core/events.js
"use strict";

export function emitEvent(name, detail = {}) {
  window.dispatchEvent(
    new CustomEvent(name, {
      detail
    })
  );
}

export function listenEvent(name, callback) {
  window.addEventListener(name, callback);
}