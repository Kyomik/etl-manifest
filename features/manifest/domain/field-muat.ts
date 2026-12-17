import type { FieldRule } from "./field-rules";
import type { SourceRow } from "./types";

type MuatField = {
  targetHeader: string;
  sourceHeader: string;
  label: string;
};

/**
 * Mapping muat follows `assets/field muat.txt`: values are copied from the
 * corresponding source column and no bongkar-only business defaults apply.
 */
const MUAT_FIELDS: MuatField[] = [
  ["NO*", "NO", "No"],
  ["JENIS KEMASAN*", "JENIS KEMASAN", "Jenis kemasan"],
  ["NOMOR CONTAINER*", "NOMOR CONTAINER", "Nomor container"],
  ["NAMA BARANG*", "NAMA BARANG", "Nama barang"],
  ["SIZE CONTAINER*", "SIZE CONTAINER", "Size container"],
  ["TIPE CONTAINER*", "TIPE CONTAINER", "Tipe container"],
  ["STATUS*", "STATUS", "Status"],
  ["HAZARDOUS (BERBAHAYA)*", "HAZARDOUS", "Hazardous"],
  ["JUMLAH UNIT*", "JUMLAH UNIT", "Jumlah unit"],
  ["TON*", "TON", "Ton"],
  ["NO. BL*", "NO. BL", "No. BL"],
  ["CONSIGNEE*", "CONSIGNEE", "Consignee"],
  ["SHIPPER*", "SHIPPER", "Shipper"],
  ["ALAMAT CONSIGNEE", "ALAMAT CONSIGNEE", "Alamat consignee"],
  ["ALAMAT SHIPPER", "ALAMAT SHIPPER", "Alamat shipper"],
  ["MENGGANGU*", "MENGGANGU", "Mengganggu"],
  ["PELABUHAN ASAL (LOAD PORT)", "PELABUHAN ASAL", "Pelabuhan asal"],
  ["PELABUHAN TUJUAN (DESTINATION)", "PELABUHAN TUJUAN", "Pelabuhan tujuan"],
  ["PELABUHAN BONGKAR (DISCHARGE)", "PELABUHAN BONGKAR", "Pelabuhan bongkar"],
].map(([targetHeader, sourceHeader, label]) => ({ targetHeader, sourceHeader, label }));

export const muatSourceAliases = Object.fromEntries(
  MUAT_FIELDS.map(({ sourceHeader, targetHeader }) => [targetHeader, sourceHeader]),
);

export const muatFieldRules: FieldRule[] = MUAT_FIELDS.map(({ targetHeader, sourceHeader, label }) => ({
  targetHeader,
  label,
  resolve: (source: SourceRow) => String(source[sourceHeader] ?? "").trim(),
}));
