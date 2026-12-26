import { readFile } from "node:fs/promises";
import { isSupportedManifestFile, maxManifestUploadBytes } from "@/config/manifest";
import { manifestServerConfig } from "@/config/manifest-server";
import { ProcessManifest } from "@/features/manifest/application/process-manifest";
import { toManifestUserMessage } from "@/features/manifest/application/manifest-error-message";
import { bongkarTemplateHeaders, prefilledBongkarFieldRules, prefilledManifestFieldRules } from "@/features/manifest/domain/field-rules";
import { parseManualManifestSettings } from "@/features/manifest/application/parse-manifest-settings";
import { ExcelJsTemplateWriter } from "@/features/manifest/infrastructure/exceljs-template-writer";
import { officialManifestTemplatePath } from "@/features/manifest/infrastructure/official-template";
import { SheetJsManifestReader } from "@/features/manifest/infrastructure/sheetjs-manifest-reader";

const bongkarProcessor = new ProcessManifest(new SheetJsManifestReader(), new ExcelJsTemplateWriter());
const prefilledBongkarReader = new SheetJsManifestReader({
  sourceSheet: "container",
  requiredHeaders: bongkarTemplateHeaders.slice(0, 36),
  headerAliases: { "0": "NO. BL*" },
});
const prefilledBongkarProcessor = new ProcessManifest(
  prefilledBongkarReader,
  new ExcelJsTemplateWriter(),
  prefilledBongkarFieldRules,
);
const prefilledMuatReader = new SheetJsManifestReader({
  sourceSheet: "container-muat",
  // NO. BL is optional for Muat. Some official MAN.43 files export this
  // header differently, so map the source column by position when present.
  requiredHeaders: bongkarTemplateHeaders.slice(0, 36).filter((header) => header !== "NO. BL*"),
  headerAliasesByColumn: { 23: "NO. BL*" },
});
const prefilledMuatProcessor = new ProcessManifest(
  prefilledMuatReader,
  new ExcelJsTemplateWriter({ targetSheet: "container-muat" }),
  prefilledManifestFieldRules,
);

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
    let prefilledBongkar = false;
    if (mode === "bongkar") {
      try {
        prefilledBongkarReader.read(input);
        prefilledBongkar = true;
      } catch {
        // Fall through to the legacy bongkar reader and its manual settings.
      }
    }
    const processor = mode === "muat" ? prefilledMuatProcessor : prefilledBongkar ? prefilledBongkarProcessor : bongkarProcessor;
    const result = await processor.execute(
      input,
      template,
      mode === "bongkar" && !prefilledBongkar ? parseManualManifestSettings(formData) : undefined,
    );
    const filename = `${manifestServerConfig.outputPrefixes[mode]}-${new Date().toISOString().slice(0, 10)}.xlsx`;
    const responseBody = new Uint8Array(result.file).buffer as ArrayBuffer;
    return new Response(responseBody, { headers: { "Cache-Control": "no-store", "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename=\"${filename}\"`, "X-Processed-Rows": String(result.summary.processedRows) } });
  } catch (error) {
    console.error("Manifest processing failed", error);
    return Response.json({ error: toManifestUserMessage(error) }, { status: 422 });
  }
}
