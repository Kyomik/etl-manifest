import { isSupportedManifestFile, maxManifestUploadBytes, unsupportedManifestFileMessage } from "@/config/manifest";
import { manifestFormatClassifier } from "@/features/manifest/manifest-workflows";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const manifest = formData.get("manifest");
    if (!(manifest instanceof File)) return Response.json({ error: "Pilih file manifest terlebih dahulu." }, { status: 400 });
    if (!isSupportedManifestFile(manifest.name)) return Response.json({ error: unsupportedManifestFileMessage }, { status: 400 });
    if (manifest.size > maxManifestUploadBytes) return Response.json({ error: `Ukuran file maksimal ${maxManifestUploadBytes / 1024 / 1024} MB.` }, { status: 400 });

    const mode = formData.get("mode") === "muat" ? "muat" : "bongkar";
    const classification = manifestFormatClassifier.classify(await manifest.arrayBuffer(), mode);
    return Response.json({ format: classification.format });
  } catch (error) {
    console.error("Manifest classification failed", error);
    return Response.json({ error: "Format file belum dapat diperiksa." }, { status: 422 });
  }
}
