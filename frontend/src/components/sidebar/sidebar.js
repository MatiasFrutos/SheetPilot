// frontend/src/components/sidebar/sidebar.js
"use strict";

const ITEMS = [
  {
    label: "Dashboard",
    path: "/",
    key: "dashboard",
    icon: "D"
  },
  {
    label: "Cargar",
    path: "/upload",
    key: "upload",
    icon: "U"
  },
  {
    label: "Análisis",
    path: "/analysis",
    key: "analysis",
    icon: "A"
  },
  {
    label: "Columnas",
    path: "/columns",
    key: "columns",
    icon: "C"
  },
  {
    label: "Vista previa",
    path: "/preview",
    key: "preview",
    icon: "V"
  },
  {
    label: "Exportar",
    path: "/export",
    key: "export",
    icon: "E"
  }
];

export function renderSidebar(activeKey = "dashboard") {
  return `
    <aside class="sp-sidebar">
      <div class="sp-sidebar__brand">
        <div class="sp-sidebar__logo">SP</div>
        <div>
          <strong>SheetPilot</strong>
          <span>Data Cleaner</span>
        </div>
      </div>

      <nav class="sp-sidebar__nav">
        ${ITEMS.map((item) => {
          return `
            <button
              class="sp-sidebar__item ${activeKey === item.key ? "is-active" : ""}"
              data-path="${item.path}"
              type="button"
            >
              <span>${item.icon}</span>
              <strong>${item.label}</strong>
            </button>
          `;
        }).join("")}
      </nav>

      <div class="sp-sidebar__footer">
        <span>CSV · TXT · XLSX</span>
      </div>
    </aside>
  `;
}

export function bindSidebarEvents() {
  document.querySelectorAll("[data-path]").forEach((button) => {
    button.addEventListener("click", () => {
      window.SheetPilot.goTo(button.dataset.path);
    });
  });
}