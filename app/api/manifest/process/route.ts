import { readFile } from "node:fs/promises";
import { isSupportedManifestFile, maxManifestUploadBytes } from "@/config/manifest";
import { manifestServerConfig } from "@/config/manifest-server";
import { ProcessManifest } from "@/features/manifest/application/process-manifest";
import { parseManualManifestSettings } from "@/features/manifest/application/parse-manifest-settings";
import { ExcelJsTemplateWriter } from "@/features/manifest/infrastructure/exceljs-template-writer";
import { officialManifestTemplatePath } from "@/features/manifest/infrastructure/official-template";
import { SheetJsManifestReader } from "@/features/manifest/infrastructure/sheetjs-manifest-reader";

const processor = new ProcessManifest(new SheetJsManifestReader(), new ExcelJsTemplateWriter());

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const manifest = formData.get("manifest");
    if (!(manifest instanceof File)) return Response.json({ error: "Pilih file manifest terlebih dahulu." }, { status: 400 });
    if (!isSupportedManifestFile(manifest.name)) return Response.json({ error: "File harus berformat .xls atau .xlsx." }, { status: 400 });
    if (manifest.size > maxManifestUploadBytes) return Response.json({ error: `Ukuran file maksimal ${maxManifestUploadBytes / 1024 / 1024} MB.` }, { status: 400 });
    const template = await readFile(officialManifestTemplatePath(process.cwd()));
    const result = await processor.execute(await manifest.arrayBuffer(), template, parseManualManifestSettings(formData));
    const filename = `${manifestServerConfig.outputPrefix}-${new Date().toISOString().slice(0, 10)}.xlsx`;
    const responseBody = new Uint8Array(result.file).buffer as ArrayBuffer;
    return new Response(responseBody, { headers: { "Cache-Control": "no-store", "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename=\"${filename}\"`, "X-Processed-Rows": String(result.summary.processedRows) } });
  } catch (error) {
    console.error("Manifest processing failed", error);
    return Response.json({ error: error instanceof Error ? error.message : "Terjadi kesalahan saat memproses file." }, { status: 422 });
  }
}
