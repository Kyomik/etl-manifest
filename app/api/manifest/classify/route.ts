import { isSupportedManifestFile, maxManifestUploadBytes } from "@/config/manifest";
import { bongkarTemplateHeaders } from "@/features/manifest/domain/field-rules";
import { SheetJsManifestReader } from "@/features/manifest/infrastructure/sheetjs-manifest-reader";

const prefilledBongkarReader = new SheetJsManifestReader({
  sourceSheet: "container",
  requiredHeaders: bongkarTemplateHeaders.slice(0, 36),
  headerAliases: { "0": "NO. BL*" },
});

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const manifest = formData.get("manifest");
    if (!(manifest instanceof File)) return Response.json({ error: "Pilih file manifest terlebih dahulu." }, { status: 400 });
    if (!isSupportedManifestFile(manifest.name)) return Response.json({ error: "File harus berformat .xls atau .xlsx." }, { status: 400 });
    if (manifest.size > maxManifestUploadBytes) return Response.json({ error: `Ukuran file maksimal ${maxManifestUploadBytes / 1024 / 1024} MB.` }, { status: 400 });

    try {
      prefilledBongkarReader.read(await manifest.arrayBuffer());
      return Response.json({ format: "bongkar-prefilled" });
    } catch {
      return Response.json({ format: "bongkar-manual" });
    }
  } catch (error) {
    console.error("Manifest classification failed", error);
    return Response.json({ error: "Format file belum dapat diperiksa." }, { status: 422 });
  }
}
