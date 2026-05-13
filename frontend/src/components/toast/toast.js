// frontend/src/components/toast/toast.js
"use strict";

export function showToast(message, type = "info") {
  const root = document.getElementById("toast-root");

  const toast = document.createElement("div");
  toast.className = `sp-toast sp-toast--${type}`;
  toast.textContent = message;

  root.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("is-leaving");
    setTimeout(() => toast.remove(), 220);
  }, 2800);
}