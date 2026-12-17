import type { ManualManifestSettings } from "@/features/manifest/domain/types";
import { FormLabel, SelectInput, TextInput } from "@/components/ui/form-controls";
import { SectionKicker } from "@/components/ui/section-kicker";

type Props = { settings: ManualManifestSettings; onChange: <K extends keyof ManualManifestSettings>(key: K, value: ManualManifestSettings[K]) => void; variant?: "primary" | "secondary"; disabled?: boolean };

export function ManifestSettingsForm({ settings, onChange, variant = "primary", disabled = false }: Props) {
  const primary = variant === "primary";
  return <div data-motion="field-group"><SectionKicker>{primary ? "Info manifest" : "Detail container"}</SectionKicker><div className="grid gap-3 sm:grid-cols-2">{primary ? <>
    <SelectField disabled={disabled} label="Jenis kemasan" value={settings.packageType} onChange={(value) => onChange("packageType", value as ManualManifestSettings["packageType"])} options={["06", "08", "10"]} />
    <TextField disabled={disabled} label="Nama barang" required value={settings.cargoName} onChange={(value) => onChange("cargoName", value)} placeholder="Contoh: NIKEL" />
  </> : <>
    <SelectField disabled={disabled} label="Tipe container" value={settings.containerType} onChange={(value) => onChange("containerType", value as ManualManifestSettings["containerType"])} options={["DRY", "RFR"]} />
    <SelectField disabled={disabled} label="Status" value={settings.cargoStatus} onChange={(value) => onChange("cargoStatus", value as ManualManifestSettings["cargoStatus"])} options={["FCL", "LCL"]} />
    <SelectField disabled={disabled} label="Hazardous" value={settings.hazardous} onChange={(value) => onChange("hazardous", value as ManualManifestSettings["hazardous"])} options={["N", "Y"]} />
    <SelectField disabled={disabled} label="Mengganggu" value={settings.disturbing} onChange={(value) => onChange("disturbing", value as ManualManifestSettings["disturbing"])} options={["N", "Y"]} />
    <SelectField disabled={disabled} label="Status minerba" value={settings.minerbaStatus} onChange={(value) => onChange("minerbaStatus", value as ManualManifestSettings["minerbaStatus"])} options={["N", "Y"]} />
  </>}</div></div>;
}

function TextField({ label, required, value, onChange, placeholder, maxLength, disabled }: { label: string; required?: boolean; value: string; onChange: (value: string) => void; placeholder: string; maxLength?: number; disabled?: boolean }) {
  const name = "cargoName";
  const autoComplete = "organization";
  return <label className="block"><FormLabel label={label} required={required} /><TextInput disabled={disabled} name={name} autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} maxLength={maxLength} /></label>;
}

function SelectField({ label, value, onChange, options, disabled }: { label: string; value: string; onChange: (value: string) => void; options: readonly string[]; disabled?: boolean }) {
  const names: Record<string, string> = { "Jenis kemasan": "packageType", "Tipe container": "containerType", Status: "cargoStatus", Hazardous: "hazardous", Mengganggu: "disturbing", "Status minerba": "minerbaStatus" };
  return <label className="block"><FormLabel label={label} /><SelectInput disabled={disabled} name={names[label]} autoComplete="on" value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option} value={option}>{option}</option>)}</SelectInput></label>;
}
