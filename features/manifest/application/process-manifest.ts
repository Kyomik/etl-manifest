import { toTargetRow, type FieldRule } from "../domain/field-rules";
import type { ProcessedWorkbook, SourceRow, TargetRow } from "../domain/types";

export interface ManifestReader {
  read(input: ArrayBuffer): SourceRow[];
}

export interface ManifestTemplateWriter {
  write(template: Buffer, rows: TargetRow[]): Promise<Uint8Array>;
}

export interface ManifestProcessor {
  execute(input: ArrayBuffer, template: Buffer, settings?: unknown, sourceRows?: SourceRow[]): Promise<ProcessedWorkbook>;
}

export class ProcessManifest implements ManifestProcessor {
  constructor(
    private readonly reader: ManifestReader,
    private readonly writer: ManifestTemplateWriter,
    private readonly rules: FieldRule<unknown>[],
  ) {}

  async execute(input: ArrayBuffer, template: Buffer, settings?: unknown, sourceRows?: SourceRow[]): Promise<ProcessedWorkbook> {
    const rowsToProcess = sourceRows ?? this.reader.read(input);
    const rows = rowsToProcess.map((row) => toTargetRow(row, settings, this.rules));
    return {
      file: await this.writer.write(template, rows),
      summary: { processedRows: rows.length, appliedFields: this.rules.map((rule) => rule.label) },
    };
  }

}
