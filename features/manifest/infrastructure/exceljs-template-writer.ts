import ExcelJS from "exceljs";

import type { ManifestTemplateWriter } from "../application/process-manifest";
import type { TargetRow } from "../domain/types";

const TARGET_SHEET = "container";

function normalize(value: unknown) {
  return String(value ?? "").trim().replace(/\s+/g, " ").toUpperCase();
}

export class ExcelJsTemplateWriter implements ManifestTemplateWriter {
  async write(template: Buffer, rows: TargetRow[]): Promise<Uint8Array> {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(template as unknown as ArrayBuffer);
    const sheet = workbook.getWorksheet(TARGET_SHEET);
    if (!sheet) throw new Error("Sheet container tidak ditemukan pada template.");

    const headerRow = this.findHeaderRow(sheet);
    const dataStartRow = headerRow + 1;
    const headers = this.headers(sheet, headerRow);
    const requiredTargets = Object.keys(rows[0] ?? {});
    const missing = requiredTargets.filter((header) => !headers.has(header));
    if (missing.length) throw new Error(`Kolom template tidak ditemukan: ${missing.join(", ")}.`);

    // `rowCount` includes every styled blank row in the template (over 1,200
    // rows in the current workbook). Clearing those cells makes ExcelJS spend
    // tens of seconds walking empty cells. Only clear rows that contain values.
    const existingLastRow = sheet.actualRowCount;
    const templateLastStyledRow = sheet.rowCount;
    this.clearValues(sheet, dataStartRow, Math.max(dataStartRow - 1, existingLastRow));
    rows.forEach((row, index) => {
      const rowNumber = dataStartRow + index;
      if (rowNumber > templateLastStyledRow) this.copyRowSchema(sheet, dataStartRow, rowNumber);
      Object.entries(row).forEach(([header, value]) => {
        const cell = sheet.getCell(rowNumber, headers.get(header)!);
        // Ton remains textual so Excel does not reinterpret the separator.
        cell.value = header === "TON*" ? String(value) : value;
      });
    });
    return new Uint8Array(await workbook.xlsx.writeBuffer());
  }

  private findHeaderRow(sheet: ExcelJS.Worksheet) {
    for (let row = 1; row <= Math.min(sheet.rowCount, 30); row += 1) {
      if (this.headers(sheet, row).has("NO*")) return row;
    }
    throw new Error("Header tabel tidak ditemukan pada template.");
  }

  private headers(sheet: ExcelJS.Worksheet, row: number) {
    const headers = new Map<string, number>();
    for (let col = 1; col <= sheet.columnCount; col += 1) {
      // ExcelJS can throw when `.text` is read from a genuinely empty cell.
      // Header matching only needs the raw cell value and must tolerate gaps.
      const value = normalize(sheet.getCell(row, col).value);
      if (value) headers.set(value, col);
    }
    return headers;
  }

  private clearValues(sheet: ExcelJS.Worksheet, startRow: number, endRow: number) {
    for (let row = startRow; row <= endRow; row += 1) {
      for (let col = 1; col <= sheet.columnCount; col += 1) sheet.getCell(row, col).value = null;
    }
  }

  private copyRowSchema(sheet: ExcelJS.Worksheet, sourceRow: number, targetRow: number) {
    for (let col = 1; col <= sheet.columnCount; col += 1) {
      const source = sheet.getCell(sourceRow, col);
      const target = sheet.getCell(targetRow, col);
      // Template styles are read-only for this operation. Reusing them avoids
      // cloning thousands of style objects for every generated row.
      target.style = source.style;
      if (source.dataValidation) target.dataValidation = source.dataValidation;
    }
    sheet.getRow(targetRow).height = sheet.getRow(sourceRow).height;
  }
}
