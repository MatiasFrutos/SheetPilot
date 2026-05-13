# 🧭 SheetPilot

> Convierte archivos CSV, TXT y Excel desordenados en datos limpios, editables y listos para exportar.

![Status](https://img.shields.io/badge/status-MVP%20funcional-22c55e?style=for-the-badge)
![Frontend](https://img.shields.io/badge/frontend-HTML%20%7C%20CSS%20%7C%20JS-5865F2?style=for-the-badge)
![Backend](https://img.shields.io/badge/backend-Node.js%20%7C%20Express-111827?style=for-the-badge)
![Export](https://img.shields.io/badge/export-CSV%20%7C%20Excel-f59e0b?style=for-the-badge)

---

## 📌 ¿Qué es SheetPilot?

**SheetPilot** es una herramienta web para analizar, limpiar y ordenar archivos de datos que vienen mal formateados.

Está pensada para resolver un problema muy común:

> Descargás un archivo CSV desde un sistema, lo abrís en Excel y todos los datos aparecen en una sola columna.

SheetPilot detecta el separador correcto, interpreta el contenido, propone columnas, permite editar la estructura y exporta el resultado como archivo limpio.

---

## 🧩 Problema que soluciona

Muchos sistemas exportan información en archivos `.csv`, `.txt` o `.xlsx`, pero al abrirlos en Excel pueden quedar así:

```txt
Registro
"Juan Perez;20333444555;juan@mail.com;Buenos Aires;Activo"
"Maria Lopez;27444555666;maria@mail.com;Cordoba;Pendiente"