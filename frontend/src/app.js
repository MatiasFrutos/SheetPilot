// frontend/src/app.js
"use strict";

import { router } from "./core/router.js";
import { state } from "./core/state.js";
import { renderNavbar, bindNavbarEvents } from "./components/navbar/navbar.js";
import { renderSidebar, bindSidebarEvents } from "./components/sidebar/sidebar.js";
import { renderDashboardPage, bindDashboardEvents } from "./pages/dashboard/dashboard.page.js";
import { renderUploadPage, bindUploadEvents } from "./pages/upload/upload.page.js";
import { renderAnalysisPage, bindAnalysisEvents } from "./pages/analysis/analysis.page.js";
import { renderColumnsPage, bindColumnsEvents } from "./pages/columns/columns.page.js";
import { renderPreviewPage, bindPreviewEvents } from "./pages/preview/preview.page.js";
import { renderExportPage, bindExportEvents } from "./pages/export/export.page.js";

const app = document.getElementById("app");

const routes = {
  "/": {
    key: "dashboard",
    title: "Dashboard",
    render: renderDashboardPage,
    bind: bindDashboardEvents
  },
  "/upload": {
    key: "upload",
    title: "Cargar archivo",
    render: renderUploadPage,
    bind: bindUploadEvents
  },
  "/analysis": {
    key: "analysis",
    title: "Análisis",
    render: renderAnalysisPage,
    bind: bindAnalysisEvents
  },
  "/columns": {
    key: "columns",
    title: "Columnas",
    render: renderColumnsPage,
    bind: bindColumnsEvents
  },
  "/preview": {
    key: "preview",
    title: "Vista previa",
    render: renderPreviewPage,
    bind: bindPreviewEvents
  },
  "/export": {
    key: "export",
    title: "Exportar",
    render: renderExportPage,
    bind: bindExportEvents
  }
};

export function goTo(path) {
  window.location.hash = path;
}

export function startApp() {
  if (!window.location.hash) {
    window.location.hash = "/";
  }

  window.addEventListener("hashchange", renderApp);
  renderApp();
}

function renderApp() {
  const currentPath = router.getPath();
  const currentRoute = routes[currentPath] || routes["/"];

  app.innerHTML = `
    <div class="sp-shell">
      ${renderSidebar(currentRoute.key)}
      <div class="sp-main">
        ${renderNavbar(currentRoute.title)}
        <main class="sp-content">
          ${currentRoute.render(state.get())}
        </main>
      </div>
    </div>
  `;

  bindSidebarEvents();
  bindNavbarEvents();
  currentRoute.bind();
}

window.SheetPilot = {
  goTo,
  state
};