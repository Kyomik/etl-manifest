import { readFile } from "node:fs/promises";
import { isSupportedManifestFile, maxManifestUploadBytes } from "@/config/manifest";
import { manifestServerConfig } from "@/config/manifest-server";
import { ManifestFormatClassifier, type ManifestFormat } from "@/features/manifest/application/classify-manifest-format";
import { ProcessManifest } from "@/features/manifest/application/process-manifest";
import { toManifestUserMessage } from "@/features/manifest/application/manifest-error-message";
import { bongkarPrefilledColumnConfig, muatPrefilledColumnConfig } from "@/features/manifest/domain/field-rules";
import { parseManualManifestSettings } from "@/features/manifest/application/parse-manifest-settings";
import { ExcelJsTemplateWriter } from "@/features/manifest/infrastructure/exceljs-template-writer";
import { officialManifestTemplatePath } from "@/features/manifest/infrastructure/official-template";
import { manualManifestReaderOptions, prefilledManifestReaderOptions, SheetJsManifestReader } from "@/features/manifest/infrastructure/sheetjs-manifest-reader";

const bongkarManualReader = new SheetJsManifestReader({
  sourceSheet: manifestServerConfig.sheets.bongkarManualSource,
  ...manualManifestReaderOptions,
});
const bongkarManualProcessor = new ProcessManifest(
  bongkarManualReader,
  new ExcelJsTemplateWriter({ targetSheet: manifestServerConfig.sheets.bongkarTarget }),
);
const bongkarPrefilledReader = new SheetJsManifestReader({
  sourceSheet: manifestServerConfig.sheets.bongkarPrefilledSource,
  ...prefilledManifestReaderOptions,
});
const bongkarPrefilledProcessor = new ProcessManifest(
  bongkarPrefilledReader,
  new ExcelJsTemplateWriter({ targetSheet: manifestServerConfig.sheets.bongkarTarget }),
  bongkarPrefilledColumnConfig,
);
const muatPrefilledReader = new SheetJsManifestReader({
  sourceSheet: manifestServerConfig.sheets.muatPrefilledSource,
  // NO. BL is optional for Muat. Some official MAN.43 files export this
  // header differently, so map the source column by position when present.
  ...prefilledManifestReaderOptions,
});
const muatPrefilledProcessor = new ProcessManifest(
  muatPrefilledReader,
  new ExcelJsTemplateWriter({ targetSheet: manifestServerConfig.sheets.muatTarget }),
  muatPrefilledColumnConfig,
);
const manifestFormatClassifier = new ManifestFormatClassifier({
  detectors: {
    bongkar: [{ format: "bongkar-prefilled", reader: bongkarPrefilledReader }],
    // Muat currently supports the official prefilled format only. A future
    // manual format can be added here without changing the processing flow.
    muat: [{ format: "muat-prefilled", reader: muatPrefilledReader }],
  },
  fallbacks: {
    bongkar: { format: "bongkar-manual", reader: bongkarManualReader },
  },
});
const processors: Record<ManifestFormat, ProcessManifest> = {
  "bongkar-manual": bongkarManualProcessor,
  "bongkar-prefilled": bongkarPrefilledProcessor,
  "muat-prefilled": muatPrefilledProcessor,
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const mode = formData.get("mode") === "muat" ? "muat" : "bongkar";
    const manifest = formData.get("manifest");
    if (!(manifest instanceof File)) return Response.json({ error: "Pilih file manifest terlebih dahulu." }, { status: 400 });
    if (!isSupportedManifestFile(manifest.name)) return Response.json({ error: "File harus berformat .xls atau .xlsx." }, { status: 400 });
    if (manifest.size > maxManifestUploadBytes) return Response.json({ error: `Ukuran file maksimal ${maxManifestUploadBytes / 1024 / 1024} MB.` }, { status: 400 });
    const template = await readFile(officialManifestTemplatePath(process.cwd(), mode));
    const input = await manifest.arrayBuffer();
    const classification = manifestFormatClassifier.classify(input, mode);
    const { format } = classification;
    const processor = processors[format];
    const result = await processor.execute(
      input,
      template,
      format === "bongkar-manual" ? parseManualManifestSettings(formData) : undefined,
      classification.rows,
    );
    const filename = `${manifestServerConfig.outputPrefixes[mode]}-${new Date().toISOString().slice(0, 10)}.xlsx`;
    const responseBody = new Uint8Array(result.file).buffer as ArrayBuffer;
    return new Response(responseBody, { headers: { "Cache-Control": "no-store", "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename=\"${filename}\"`, "X-Processed-Rows": String(result.summary.processedRows) } });
  } catch (error) {
    console.error("Manifest processing failed", error);
    return Response.json({ error: toManifestUserMessage(error) }, { status: 422 });
  }
}
