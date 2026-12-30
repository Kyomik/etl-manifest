import type { ManifestReader } from "./process-manifest";

export type ManifestFormat = "bongkar-manual" | "bongkar-prefilled" | "muat-prefilled";
type ManifestMode = "bongkar" | "muat";

type FormatDetector = {
  format: ManifestFormat;
  reader: ManifestReader;
};

type ClassifierOptions = {
  detectors: Record<ManifestMode, FormatDetector[]>;
  fallbacks: Partial<Record<ManifestMode, ManifestFormat>>;
};

export class ManifestFormatClassifier {
  constructor(private readonly options: ClassifierOptions) {}

  classify(input: ArrayBuffer, mode: ManifestMode): ManifestFormat {
    for (const detector of this.options.detectors[mode]) {
      if (this.canRead(detector.reader, input)) return detector.format;
    }
    const fallback = this.options.fallbacks[mode];
    if (fallback) return fallback;
    throw new Error("Format manifest tidak dikenali.");
  }

  private canRead(reader: ManifestReader, input: ArrayBuffer) {
    try {
      reader.read(input);
      return true;
    } catch {
      return false;
    }
  }
}
