import { isSupportedManifestFile, maxManifestUploadBytes } from "@/config/manifest";
import { manifestServerConfig } from "@/config/manifest-server";
import { ManifestFormatClassifier } from "@/features/manifest/application/classify-manifest-format";
import { manualManifestReaderOptions, prefilledManifestReaderOptions, SheetJsManifestReader } from "@/features/manifest/infrastructure/sheetjs-manifest-reader";

const bongkarPrefilledReader = new SheetJsManifestReader({
  sourceSheet: manifestServerConfig.sheets.bongkarPrefilledSource,
  ...prefilledManifestReaderOptions,
});
const bongkarManualReader = new SheetJsManifestReader({
  sourceSheet: manifestServerConfig.sheets.bongkarManualSource,
  ...manualManifestReaderOptions,
});
const muatPrefilledReader = new SheetJsManifestReader({
  sourceSheet: manifestServerConfig.sheets.muatPrefilledSource,
  ...prefilledManifestReaderOptions,
});
const manifestFormatClassifier = new ManifestFormatClassifier({
  detectors: {
    bongkar: [{ format: "bongkar-prefilled", reader: bongkarPrefilledReader }],
    muat: [{ format: "muat-prefilled", reader: muatPrefilledReader }],
  },
  fallbacks: {
    bongkar: { format: "bongkar-manual", reader: bongkarManualReader },
  },
});

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const manifest = formData.get("manifest");
    if (!(manifest instanceof File)) return Response.json({ error: "Pilih file manifest terlebih dahulu." }, { status: 400 });
    if (!isSupportedManifestFile(manifest.name)) return Response.json({ error: "File harus berformat .xls atau .xlsx." }, { status: 400 });
    if (manifest.size > maxManifestUploadBytes) return Response.json({ error: `Ukuran file maksimal ${maxManifestUploadBytes / 1024 / 1024} MB.` }, { status: 400 });

    const mode = formData.get("mode") === "muat" ? "muat" : "bongkar";
    const classification = manifestFormatClassifier.classify(await manifest.arrayBuffer(), mode);
    return Response.json({ format: classification.format });
  } catch (error) {
    console.error("Manifest classification failed", error);
    return Response.json({ error: "Format file belum dapat diperiksa." }, { status: 422 });
  }
}
