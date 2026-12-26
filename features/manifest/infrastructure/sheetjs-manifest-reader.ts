import * as XLSX from "xlsx";
import { manifestServerConfig } from "@/config/manifest-server";

import type { ManifestReader } from "../application/process-manifest";
import type { SourceRow } from "../domain/types";

type ReaderOptions = {
  sourceSheet?: string;
  requiredHeaders?: string[];
  headerAliases?: Record<string, string>;
  headerAliasesByColumn?: Record<number, string>;
};

function normalize(value: unknown) {
  return String(value ?? "").trim().replace(/\s+/g, " ").toUpperCase();
}

export class SheetJsManifestReader implements ManifestReader {
  constructor(private readonly options: ReaderOptions = {}) {}

  read(input: ArrayBuffer): SourceRow[] {
    const workbook = XLSX.read(input, { type: "array", cellDates: true });
    const sheet = workbook.Sheets[this.options.sourceSheet ?? manifestServerConfig.sourceSheet] ?? workbook.Sheets[workbook.SheetNames[0]];
    if (!sheet) throw new Error("Sheet manifest tidak ditemukan.");
    const range = XLSX.utils.decode_range(sheet["!ref"] ?? "A1:A1");
    const headerRow = this.findHeaderRow(sheet, range);
    const headers = this.headers(sheet, headerRow, range);
    const requiredHeaders = (this.options.requiredHeaders ?? ["NO", "CONTAINER", "WEIGHT"]).map(normalize);
    const missing = requiredHeaders.filter((header) => !headers.has(header));
    if (missing.length) throw new Error(`Kolom manifest tidak ditemukan: ${missing.join(", ")}.`);

    const rows: SourceRow[] = [];
    const rowIdentityHeader = requiredHeaders[0] ?? "NO";
    for (let row = headerRow + 1; row <= range.e.r; row += 1) {
      const values: SourceRow = {};
      let hasValue = false;
      headers.forEach((column, header) => {
        const value = sheet[XLSX.utils.encode_cell({ r: row, c: column })]?.v;
        if (value !== undefined && value !== null && String(value).trim() !== "") hasValue = true;
        values[header] = value;
      });
      if (hasValue && String(values[rowIdentityHeader] ?? "").trim()) rows.push(values);
    }
    if (!rows.length) throw new Error("Tidak ada baris data pada manifest.");
    return rows;
  }

  private findHeaderRow(sheet: XLSX.WorkSheet, range: XLSX.Range) {
    for (let row = range.s.r; row <= Math.min(range.e.r, 30); row += 1) {
      const values = new Set<string>();
      for (let col = range.s.c; col <= range.e.c; col += 1) {
        const header = normalize(sheet[XLSX.utils.encode_cell({ r: row, c: col })]?.v);
        const alias = this.options.headerAliasesByColumn?.[col] ?? this.options.headerAliases?.[header];
        values.add(alias ?? header);
      }
      const requiredHeaders = (this.options.requiredHeaders ?? ["NO", "CONTAINER", "WEIGHT"]).map(normalize);
      if (requiredHeaders.every((header) => values.has(header))) return row;
    }
    throw new Error("Baris header manifest tidak ditemukan.");
  }

  private headers(sheet: XLSX.WorkSheet, row: number, range: XLSX.Range) {
    const headers = new Map<string, number>();
    for (let col = range.s.c; col <= range.e.c; col += 1) {
      const header = normalize(sheet[XLSX.utils.encode_cell({ r: row, c: col })]?.v);
      if (header) headers.set(this.options.headerAliases?.[header] ?? header, col);
    }
    for (let col = range.s.c; col <= range.e.c; col += 1) {
      const header = normalize(sheet[XLSX.utils.encode_cell({ r: row, c: col })]?.v);
      const alias = this.options.headerAliasesByColumn?.[col];
      if (header && alias && !headers.has(alias)) headers.set(alias, col);
    }
    return headers;
  }
}
