// backend/src/utils/response.util.js
"use strict";

function ok(res, data = {}, status = 200) {
  return res.status(status).json({
    ok: true,
    ...data
  });
}

function fail(res, message = "ERROR", status = 400, extra = {}) {
  return res.status(status).json({
    ok: false,
    message,
    ...extra
  });
}

module.exports = {
  ok,
  fail
};