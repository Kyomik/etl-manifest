import type { ManualManifestSettings, SourceRow, TargetRow } from "./types";

export type FieldRule<TSettings = unknown> = {
  targetHeader: string;
  label: string;
  resolve(source: SourceRow, settings: TSettings): string | number;
};

function sourceValue(source: SourceRow, key: string) {
  const normalizedKey = key.trim().replace(/\s+/g, " ").toUpperCase();
  return String(source[normalizedKey] ?? "").trim();
}

function normalizeNumericSeparator(value: string) {
  const compact = value.replace(/\s/g, "");
  const lastComma = compact.lastIndexOf(",");
  const lastDot = compact.lastIndexOf(".");

  if (lastComma >= 0 && lastDot >= 0) {
    const decimalSeparator = lastComma > lastDot ? "," : ".";
    const thousandsSeparator = decimalSeparator === "," ? "." : ",";
    return compact.replaceAll(thousandsSeparator, "").replace(decimalSeparator, ".");
  }

  return compact.replace(",", ".");
}

function parseNumericValue(value: string) {
  const normalized = normalizeNumericSeparator(value);
  if (!/^\d+(\.\d+)?$/.test(normalized)) throw new Error(`Berat tidak valid: "${value}".`);
  return Number(normalized);
}

function kilogramsToTons(value: string) {
  return parseNumericValue(value) / 1000;
}

function formatTons(value: number) {
  return value.toFixed(3);
}

function containerSize(value: string) {
  const match = value.match(/\b(20|40|45)\b/);
  if (!match) throw new Error(`Ukuran container tidak valid: "${value}".`);
  return match[1];
}

function formattedWeight(value: string) {
  return formatTons(kilogramsToTons(value));
}

/**
 * Declarative mapping rules. Add a target field here; parsing and workbook
 * writing remain unchanged (Open/Closed Principle).
 */
export const bongkarManualFieldRules: FieldRule<ManualManifestSettings>[] = [
  { targetHeader: "NO*", label: "No", resolve: (source) => sourceValue(source, "NO") },
  { targetHeader: "JENIS KEMASAN*", label: "Jenis kemasan", resolve: (_, settings) => settings.packageType },
  { targetHeader: "NOMOR CONTAINER*", label: "Nomor container", resolve: (source) => sourceValue(source, "CONTAINER") },
  { targetHeader: "BOOKING NUMBER", label: "Booking number", resolve: (source) => sourceValue(source, "ID") },
  { targetHeader: "NAMA BARANG*", label: "Nama barang", resolve: (_, settings) => settings.cargoName.toUpperCase() },
  { targetHeader: "SIZE CONTAINER*", label: "Size container", resolve: (source) => containerSize(sourceValue(source, "SIZE")) },
  { targetHeader: "TIPE CONTAINER*", label: "Tipe container", resolve: (_, settings) => settings.containerType },
  { targetHeader: "STATUS*", label: "Status", resolve: (_, settings) => settings.cargoStatus },
  { targetHeader: "HAZARDOUS (BERBAHAYA)*", label: "Hazardous", resolve: (_, settings) => settings.hazardous },
  { targetHeader: "TON*", label: "Ton", resolve: (source) => formattedWeight(sourceValue(source, "WEIGHT")) },
  { targetHeader: "CONSIGNEE*", label: "Consignee", resolve: (source) => sourceValue(source, "SHIPPER") },
  { targetHeader: "SHIPPER*", label: "Shipper", resolve: (source) => sourceValue(source, "SHIPPER") },
  { targetHeader: "ALAMAT CONSIGNEE", label: "Alamat consignee", resolve: () => "PALOPO" },
  { targetHeader: "ALAMAT SHIPPER", label: "Alamat shipper", resolve: () => "SURABAYA" },
  { targetHeader: "NOTIFY", label: "Notify", resolve: (source) => sourceValue(source, "LOKASI") },
  { targetHeader: "MENGGANGU*", label: "Mengganggu", resolve: (_, settings) => settings.disturbing },
  { targetHeader: "NOMOR SEAL", label: "Nomor seal", resolve: (source) => sourceValue(source, "SEAL") },
  { targetHeader: "PELABUHAN ASAL (LOAD PORT)", label: "Pelabuhan asal", resolve: () => "SURABAYA" },
  { targetHeader: "PELABUHAN TUJUAN (DESTINATION)", label: "Pelabuhan tujuan", resolve: () => "PALOPO" },
  { targetHeader: "PELABUHAN BONGKAR (DISCHARGE)", label: "Pelabuhan bongkar", resolve: () => "PALOPO" },
  { targetHeader: "STATUS MINERBA", label: "Status minerba", resolve: (_, settings) => settings.minerbaStatus },
];

/** Columns shared by the prefilled Bongkar and Muat workbooks, in template order. */
export const prefilledManifestHeaders = [
  "NO*", "JENIS KEMASAN*", "NOMOR CONTAINER*", "BOOKING NUMBER", "ISO CODE", "UN NUMBER",
  "REFEER PLUG FROM DATE", "TEMPRATURE0", "TEMPERATURE CODE (FAHRENHEIT / CELCIUS)", "LOP",
  "IMO CODE", "NAMA BARANG*", "SIZE CONTAINER*", "TIPE CONTAINER*", "OVER HEIGHT (OH) / cm",
  "OVER WEIGHT (OW)  / cm", "OVER LENGTH (OL) / cm", "STATUS*", "HAZARDOUS (BERBAHAYA)*",
  "NOMOR LABEL", "JUMLAH UNIT*", "TON*", "METRIK (M3)", "NO. BL*", "TANGGAL BL", "CONSIGNEE*",
  "SHIPPER*", "ALAMAT CONSIGNEE", "ALAMAT SHIPPER", "NOTIFY", "ALAMAT NOTIFY", "MENGGANGU*",
  "NOMOR SEAL", "PELABUHAN ASAL (LOAD PORT)", "PELABUHAN TUJUAN (DESTINATION)",
  "PELABUHAN BONGKAR (DISCHARGE)", "STATUS MINERBA", "LHV", "NTPN ROYALTY", "NO PAB",
] as const;

/** Copy rules for a workbook that already contains target-shaped rows. */
export const prefilledManifestColumnRules: FieldRule<unknown>[] = prefilledManifestHeaders.map((targetHeader) => ({
  targetHeader,
  label: targetHeader,
  resolve: (source) => {
    const value = sourceValue(source, targetHeader);
    return targetHeader === "TON*" ? normalizeNumericSeparator(value) : value;
  },
}));

/** Column config for the three supported workflows. */
export const bongkarManualColumnConfig = bongkarManualFieldRules;
export const bongkarPrefilledColumnConfig = prefilledManifestColumnRules;
export const muatPrefilledColumnConfig = prefilledManifestColumnRules;

export function toTargetRow<TSettings>(source: SourceRow, settings: TSettings | undefined, rules: FieldRule<TSettings>[]): TargetRow {
  return Object.fromEntries(rules.map((rule) => [rule.targetHeader, rule.resolve(source, settings as TSettings)]));
}
