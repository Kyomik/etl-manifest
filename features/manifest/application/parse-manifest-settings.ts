import type { ManualManifestSettings } from "../domain/types";

const PACKAGE_TYPES = ["06", "08", "10"] as const;
const CONTAINER_TYPES = ["DRY", "RFR"] as const;
const CARGO_STATUSES = ["FCL", "LCL"] as const;
const YES_NO = ["Y", "N"] as const;

function requiredText(value: FormDataEntryValue | null, label: string) {
  const text = String(value ?? "").trim();
  if (!text) throw new Error(`${label} wajib diisi.`);
  if (text.includes("&")) throw new Error(`${label} tidak boleh mengandung karakter &.`);
  if (label === "Alamat shipper" && text.length > 50) throw new Error("Alamat shipper maksimal 50 karakter.");
  return text;
}

function enumValue<T extends readonly string[]>(value: FormDataEntryValue | null, allowed: T, label: string): T[number] {
  const text = String(value ?? "");
  if (!allowed.includes(text)) throw new Error(`${label} tidak valid.`);
  return text;
}

export function parseManualManifestSettings(formData: FormData): ManualManifestSettings {
  return {
    packageType: enumValue(formData.get("packageType"), PACKAGE_TYPES, "Jenis kemasan") as ManualManifestSettings["packageType"],
    cargoName: requiredText(formData.get("cargoName"), "Nama barang"),
    containerType: enumValue(formData.get("containerType"), CONTAINER_TYPES, "Tipe container") as ManualManifestSettings["containerType"],
    cargoStatus: enumValue(formData.get("cargoStatus"), CARGO_STATUSES, "Status") as ManualManifestSettings["cargoStatus"],
    hazardous: enumValue(formData.get("hazardous"), YES_NO, "Hazardous") as ManualManifestSettings["hazardous"],
    shipperAddress: requiredText(formData.get("shipperAddress"), "Alamat shipper"),
    disturbing: enumValue(formData.get("disturbing"), YES_NO, "Mengganggu") as ManualManifestSettings["disturbing"],
    originPort: requiredText(formData.get("originPort"), "Pelabuhan asal"),
    minerbaStatus: enumValue(formData.get("minerbaStatus"), YES_NO, "Status minerba") as ManualManifestSettings["minerbaStatus"],
  };
}
