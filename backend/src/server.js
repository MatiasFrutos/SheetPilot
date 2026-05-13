// backend/src/server.js
"use strict";

const app = require("./app");
const { env } = require("./config/env.config");

app.listen(env.PORT, () => {
  console.log("============================================================");
  console.log("SheetPilot Backend online");
  console.log(`URL: http://localhost:${env.PORT}`);
  console.log(`Health: http://localhost:${env.PORT}/api/health`);
  console.log("============================================================");
});