import { manifestServerConfig } from "@/config/manifest-server";
import { ManifestFormatClassifier, type ManifestFormat } from "./application/classify-manifest-format";
import { parseManualManifestSettings } from "./application/parse-manifest-settings";
import { ProcessManifest, type ManifestProcessor } from "./application/process-manifest";
import { bongkarManualFieldRules, bongkarPrefilledColumnConfig, muatPrefilledColumnConfig } from "./domain/field-rules";
import { ExcelJsTemplateWriter } from "./infrastructure/exceljs-template-writer";
import { manualManifestReaderOptions, prefilledManifestReaderOptions, SheetJsManifestReader } from "./infrastructure/sheetjs-manifest-reader";

const bongkarManualReader = new SheetJsManifestReader({
  sourceSheet: manifestServerConfig.sheets.bongkarManualSource,
  ...manualManifestReaderOptions,
});
const bongkarPrefilledReader = new SheetJsManifestReader({
  sourceSheet: manifestServerConfig.sheets.bongkarPrefilledSource,
  ...prefilledManifestReaderOptions,
});
const muatPrefilledReader = new SheetJsManifestReader({
  sourceSheet: manifestServerConfig.sheets.muatPrefilledSource,
  ...prefilledManifestReaderOptions,
});

export const manifestFormatClassifier = new ManifestFormatClassifier({
  detectors: {
    bongkar: [{ format: "bongkar-prefilled", reader: bongkarPrefilledReader }],
    muat: [{ format: "muat-prefilled", reader: muatPrefilledReader }],
  },
  fallbacks: {
    bongkar: { format: "bongkar-manual", reader: bongkarManualReader },
  },
});

export type ManifestWorkflow = {
  processor: ManifestProcessor;
  parseSettings?: (formData: FormData) => unknown;
};

export const manifestWorkflows: Record<ManifestFormat, ManifestWorkflow> = {
  "bongkar-manual": {
    processor: new ProcessManifest(
      bongkarManualReader,
      new ExcelJsTemplateWriter({ targetSheet: manifestServerConfig.sheets.bongkarTarget }),
      bongkarManualFieldRules,
    ),
    parseSettings: parseManualManifestSettings,
  },
  "bongkar-prefilled": {
    processor: new ProcessManifest(
      bongkarPrefilledReader,
      new ExcelJsTemplateWriter({ targetSheet: manifestServerConfig.sheets.bongkarTarget }),
      bongkarPrefilledColumnConfig,
    ),
  },
  "muat-prefilled": {
    processor: new ProcessManifest(
      muatPrefilledReader,
      new ExcelJsTemplateWriter({ targetSheet: manifestServerConfig.sheets.muatTarget }),
      muatPrefilledColumnConfig,
    ),
  },
};
