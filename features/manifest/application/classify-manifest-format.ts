import type { ManifestReader } from "./process-manifest";

export type ManifestFormat = "bongkar-manual" | "bongkar-prefilled" | "muat-prefilled";
type ManifestMode = "bongkar" | "muat";

type FormatDetector = {
  format: ManifestFormat;
  reader: ManifestReader;
};

type ClassifierOptions = {
  detectors: Record<ManifestMode, FormatDetector[]>;
  fallbacks: Partial<Record<ManifestMode, FormatDetector>>;
};

export type ClassifiedManifest = {
  format: ManifestFormat;
  rows: ReturnType<ManifestReader["read"]>;
};

export class ManifestFormatClassifier {
  constructor(private readonly options: ClassifierOptions) {}

  classify(input: ArrayBuffer, mode: ManifestMode): ClassifiedManifest {
    for (const detector of this.options.detectors[mode]) {
      const rows = this.tryRead(detector.reader, input);
      if (rows) return { format: detector.format, rows };
    }
    const fallback = this.options.fallbacks[mode];
    if (fallback) {
      const rows = fallback.reader.read(input);
      return { format: fallback.format, rows };
    }
    throw new Error("Format manifest tidak dikenali.");
  }

  private tryRead(reader: ManifestReader, input: ArrayBuffer) {
    try {
      return reader.read(input);
    } catch {
      return undefined;
    }
  }
}
