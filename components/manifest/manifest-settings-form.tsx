import type { ManualManifestSettings } from "@/features/manifest/domain/types";
import { FormLabel, SelectInput, TextInput } from "@/components/ui/form-controls";
import { SectionKicker } from "@/components/ui/section-kicker";

type Props = { settings: ManualManifestSettings; onChange: <K extends keyof ManualManifestSettings>(key: K, value: ManualManifestSettings[K]) => void; variant?: "primary" | "secondary" };

export function ManifestSettingsForm({ settings, onChange, variant = "primary" }: Props) {
  const primary = variant === "primary";
  return <div data-motion="field-group"><SectionKicker>{primary ? "Info manifest" : "Detail container"}</SectionKicker><div className="grid gap-3 sm:grid-cols-2">{primary ? <>
    <SelectField label="Jenis kemasan" value={settings.packageType} onChange={(value) => onChange("packageType", value as ManualManifestSettings["packageType"])} options={["06", "08", "10"]} />
    <TextField label="Nama barang" required value={settings.cargoName} onChange={(value) => onChange("cargoName", value)} placeholder="Contoh: NIKEL" />
    <TextField label="Pelabuhan asal" required value={settings.originPort} onChange={(value) => onChange("originPort", value)} placeholder="Contoh: MAKASSAR" />
    <TextField label="Alamat shipper" required value={settings.shipperAddress} onChange={(value) => onChange("shipperAddress", value)} placeholder="Contoh: PALOPO" maxLength={50} />
  </> : <>
    <SelectField label="Tipe container" value={settings.containerType} onChange={(value) => onChange("containerType", value as ManualManifestSettings["containerType"])} options={["DRY", "RFR"]} />
    <SelectField label="Status" value={settings.cargoStatus} onChange={(value) => onChange("cargoStatus", value as ManualManifestSettings["cargoStatus"])} options={["FCL", "LCL"]} />
    <SelectField label="Hazardous" value={settings.hazardous} onChange={(value) => onChange("hazardous", value as ManualManifestSettings["hazardous"])} options={["N", "Y"]} />
    <SelectField label="Mengganggu" value={settings.disturbing} onChange={(value) => onChange("disturbing", value as ManualManifestSettings["disturbing"])} options={["N", "Y"]} />
    <SelectField label="Status minerba" value={settings.minerbaStatus} onChange={(value) => onChange("minerbaStatus", value as ManualManifestSettings["minerbaStatus"])} options={["N", "Y"]} />
  </>}</div></div>;
}

function TextField({ label, required, value, onChange, placeholder, maxLength }: { label: string; required?: boolean; value: string; onChange: (value: string) => void; placeholder: string; maxLength?: number }) {
  const name = label === "Nama barang" ? "cargoName" : label === "Pelabuhan asal" ? "originPort" : "shipperAddress";
  const autoComplete = label === "Nama barang" ? "organization" : "address-level2";
  return <label className="block"><FormLabel label={label} required={required} /><TextInput name={name} autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} maxLength={maxLength} /></label>;
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: readonly string[] }) {
  const names: Record<string, string> = { "Jenis kemasan": "packageType", "Tipe container": "containerType", Status: "cargoStatus", Hazardous: "hazardous", Mengganggu: "disturbing", "Status minerba": "minerbaStatus" };
  return <label className="block"><FormLabel label={label} /><SelectInput name={names[label]} autoComplete="on" value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option} value={option}>{option}</option>)}</SelectInput></label>;
}
