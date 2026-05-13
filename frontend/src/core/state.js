// frontend/src/core/state.js
"use strict";

const DEFAULT_STATE = {
  uploadedFile: null,
  rawRows: [],
  analyzedRows: [],
  columns: [],
  analysis: null,
  exportReady: false,
  processedFiles: 0
};

let store = structuredClone(DEFAULT_STATE);

export const state = {
  get() {
    return store;
  },

  set(partial) {
    store = {
      ...store,
      ...partial
    };
  },

  reset() {
    store = structuredClone(DEFAULT_STATE);
  },

  updateColumn(columnId, patch) {
    store.columns = store.columns.map((column) => {
      if (column.id !== columnId) return column;
      return {
        ...column,
        ...patch
      };
    });
  },

  removeColumn(columnId) {
    store.columns = store.columns.map((column) => {
      if (column.id !== columnId) return column;
      return {
        ...column,
        visible: false
      };
    });
  },

  addColumn(name = "Nueva columna") {
    const nextIndex = store.columns.length + 1;

    store.columns.push({
      id: `col_${Date.now()}`,
      originalName: name,
      currentName: name,
      visible: true,
      order: nextIndex,
      added: true
    });

    store.analyzedRows = store.analyzedRows.map((row) => {
      return {
        ...row,
        [name]: ""
      };
    });
  },

  reorderColumns(ids) {
    store.columns = store.columns
      .map((column) => {
        const index = ids.indexOf(column.id);
        return {
          ...column,
          order: index >= 0 ? index + 1 : column.order
        };
      })
      .sort((a, b) => a.order - b.order);
  }
};