export type SourceRow = Record<string, string | number | undefined>;

export type ManualManifestSettings = {
  packageType: "06" | "08" | "10";
  cargoName: string;
  containerType: "DRY" | "RFR";
  cargoStatus: "FCL" | "LCL";
  hazardous: "Y" | "N";
  shipperAddress: string;
  disturbing: "Y" | "N";
  originPort: string;
  minerbaStatus: "Y" | "N";
};

export type TargetRow = Record<string, string | number>;

export type ProcessingSummary = {
  processedRows: number;
  appliedFields: string[];
};

export type ProcessedWorkbook = {
  file: Uint8Array;
  summary: ProcessingSummary;
};
