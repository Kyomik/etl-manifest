import { bongkarManualFieldRules, toTargetRow, type FieldRule } from "../domain/field-rules";
import type { ManualManifestSettings, ProcessedWorkbook, SourceRow } from "../domain/types";

export interface ManifestReader {
  read(input: ArrayBuffer): SourceRow[];
}

export interface ManifestTemplateWriter {
  write(template: Buffer, rows: ReturnType<typeof toTargetRow>[]): Promise<Uint8Array>;
}

export class ProcessManifest {
  constructor(
    private readonly reader: ManifestReader,
    private readonly writer: ManifestTemplateWriter,
    private readonly rules: FieldRule[] = bongkarManualFieldRules,
  ) {}

  async execute(input: ArrayBuffer, template: Buffer, settings?: ManualManifestSettings, sourceRows?: SourceRow[]): Promise<ProcessedWorkbook> {
    const rowsToProcess = sourceRows ?? this.reader.read(input);
    const rows = rowsToProcess.map((row) => toTargetRow(row, settings, this.rules));
    return {
      file: await this.writer.write(template, rows),
      summary: { processedRows: rows.length, appliedFields: this.rules.map((rule) => rule.label) },
    };
  }

}
