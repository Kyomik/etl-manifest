import { readFile } from "node:fs/promises";
import { isSupportedManifestFile, maxManifestUploadBytes, unsupportedManifestFileMessage } from "@/config/manifest";
import { manifestServerConfig } from "@/config/manifest-server";
import { toManifestUserMessage } from "@/features/manifest/application/manifest-error-message";
import { officialManifestTemplatePath } from "@/features/manifest/infrastructure/official-template";
import { manifestFormatClassifier, manifestWorkflows } from "@/features/manifest/manifest-workflows";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const mode = formData.get("mode") === "muat" ? "muat" : "bongkar";
    const manifest = formData.get("manifest");
    if (!(manifest instanceof File)) return Response.json({ error: "Pilih file manifest terlebih dahulu." }, { status: 400 });
    if (!isSupportedManifestFile(manifest.name)) return Response.json({ error: unsupportedManifestFileMessage }, { status: 400 });
    if (manifest.size > maxManifestUploadBytes) return Response.json({ error: `Ukuran file maksimal ${maxManifestUploadBytes / 1024 / 1024} MB.` }, { status: 400 });
    const template = await readFile(officialManifestTemplatePath(process.cwd(), mode));
    const input = await manifest.arrayBuffer();
    const classification = manifestFormatClassifier.classify(input, mode);
    const { format } = classification;
    const workflow = manifestWorkflows[format];
    const result = await workflow.processor.execute(
      input,
      template,
      workflow.parseSettings?.(formData),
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
