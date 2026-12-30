import ExcelJS from "exceljs";
import { manifestServerConfig } from "@/config/manifest-server";

import type { ManifestTemplateWriter } from "../application/process-manifest";
import type { TargetRow } from "../domain/types";

function normalize(value: unknown) {
  return String(value ?? "").trim().replace(/\s+/g, " ").toUpperCase();
}

function normalizeCellValue(value: unknown) {
  if (value && typeof value === "object" && "richText" in value && Array.isArray(value.richText)) {
    return normalize(value.richText.map((part: { text?: string }) => part.text ?? "").join(""));
  }
  return normalize(value);
}

type WriterOptions = { targetSheet?: string; packagingSheet?: string };

export class ExcelJsTemplateWriter implements ManifestTemplateWriter {
  constructor(private readonly options: WriterOptions = {}) {}

  async write(template: Buffer, rows: TargetRow[]): Promise<Uint8Array> {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(template as unknown as ArrayBuffer);
    const sheet = workbook.getWorksheet(this.options.targetSheet ?? manifestServerConfig.sheets.bongkarTarget);
    if (!sheet) throw new Error("Sheet container tidak ditemukan pada template.");

    const headerRow = this.findHeaderRow(sheet);
    const dataStartRow = headerRow + 1;
    const headers = this.headers(sheet, headerRow);
    const packagingOptions = this.readPackagingOptions(workbook);
    const requiredTargets = Object.keys(rows[0] ?? {});
    const missing = requiredTargets.filter((header) => !headers.has(normalize(header)));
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
        const cell = sheet.getCell(rowNumber, headers.get(normalize(header))!);
        // Ton remains textual so Excel does not reinterpret the separator.
        cell.value = header === "TON*" ? String(value) : value;
        // ExcelJS does not read the x14 validation extension used by the
        // template for this field. Mirror the template's own options only
        // when needed so ExcelJS does not drop the dropdown on export.
        if (header === "JENIS KEMASAN*" && packagingOptions.length) {
          cell.dataValidation = {
            type: "list",
            allowBlank: false,
            formulae: [`"${packagingOptions.join(",")}"`],
            showErrorMessage: true,
            showInputMessage: true,
          };
        }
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
      const value = normalizeCellValue(sheet.getCell(row, col).value);
      if (value) headers.set(value, col);
    }
    return headers;
  }

  private readPackagingOptions(workbook: ExcelJS.Workbook) {
    const sheet = workbook.getWorksheet(this.options.packagingSheet ?? manifestServerConfig.sheets.packaging);
    if (!sheet) return [];
    return [6, 7, 8]
      .map((row) => String(sheet.getCell(`A${row}`).value ?? "").trim())
      .filter(Boolean);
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
