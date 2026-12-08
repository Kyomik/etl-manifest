import { manifestFieldRules, toTargetRow } from "../domain/field-rules";
import type { ManualManifestSettings, ProcessedWorkbook, SourceRow } from "../domain/types";

export interface ManifestReader {
  read(input: ArrayBuffer): SourceRow[];
}

export interface ManifestTemplateWriter {
  write(template: Buffer, rows: ReturnType<typeof toTargetRow>[]): Promise<Uint8Array>;
}

export class ProcessManifest {
  constructor(private readonly reader: ManifestReader, private readonly writer: ManifestTemplateWriter) {}

  async execute(input: ArrayBuffer, template: Buffer, settings: ManualManifestSettings): Promise<ProcessedWorkbook> {
    const sourceRows = this.reader.read(input);
    const rows = sourceRows.map((row) => toTargetRow(row, settings));
    return {
      file: await this.writer.write(template, rows),
      summary: { processedRows: rows.length, appliedFields: manifestFieldRules.map((rule) => rule.label) },
    };
  }

}
