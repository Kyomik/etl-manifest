import type { ManualManifestSettings, SourceRow, TargetRow } from "./types";

export type FieldRule = {
  targetHeader: string;
  label: string;
  resolve: (source: SourceRow, settings: ManualManifestSettings) => string | number;
};

function sourceValue(source: SourceRow, key: string) {
  return String(source[key] ?? "").trim();
}

function containerSize(value: string) {
  const match = value.match(/\b(20|40|45)\b/);
  if (!match) throw new Error(`Ukuran container tidak valid: "${value}".`);
  return match[1];
}

function formattedWeight(value: string) {
  const compact = value.replace(/\s/g, "");
  const lastComma = compact.lastIndexOf(",");
  const lastDot = compact.lastIndexOf(".");
  let normalized = compact;

  if (lastComma >= 0 && lastDot >= 0) {
    const decimalSeparator = lastComma > lastDot ? "," : ".";
    const thousandsSeparator = decimalSeparator === "," ? "." : ",";
    normalized = compact.replaceAll(thousandsSeparator, "").replace(decimalSeparator, ".");
  } else if (lastComma >= 0) {
    normalized = compact.replace(",", ".");
  }

  if (!/^\d+(\.\d+)?$/.test(normalized)) throw new Error(`Berat tidak valid: "${value}".`);
  const tons = Number(normalized) / 1000;
  return tons.toFixed(3);
}

/**
 * Declarative mapping rules. Add a target field here; parsing and workbook
 * writing remain unchanged (Open/Closed Principle).
 */
export const manifestFieldRules: FieldRule[] = [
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
  { targetHeader: "ALAMAT SHIPPER", label: "Alamat shipper", resolve: (_, settings) => settings.shipperAddress.toUpperCase() },
  { targetHeader: "NOTIFY", label: "Notify", resolve: (source) => sourceValue(source, "LOKASI") },
  { targetHeader: "MENGGANGU*", label: "Mengganggu", resolve: (_, settings) => settings.disturbing },
  { targetHeader: "NOMOR SEAL", label: "Nomor seal", resolve: (source) => sourceValue(source, "SEAL") },
  { targetHeader: "PELABUHAN ASAL (LOAD PORT)", label: "Pelabuhan asal", resolve: (_, settings) => settings.originPort.toUpperCase() },
  { targetHeader: "PELABUHAN TUJUAN (DESTINATION)", label: "Pelabuhan tujuan", resolve: () => "PALOPO" },
  { targetHeader: "PELABUHAN BONGKAR (DISCHARGE)", label: "Pelabuhan bongkar", resolve: () => "PALOPO" },
  { targetHeader: "STATUS MINERBA", label: "Status minerba", resolve: (_, settings) => settings.minerbaStatus },
];

export function toTargetRow(source: SourceRow, settings: ManualManifestSettings): TargetRow {
  return Object.fromEntries(manifestFieldRules.map((rule) => [rule.targetHeader, rule.resolve(source, settings)]));
}
