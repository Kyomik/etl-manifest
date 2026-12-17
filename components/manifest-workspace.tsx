"use client";

import { useState } from "react";
import { FileInput, PackageOpen } from "lucide-react";
import { ManifestUploader } from "@/components/manifest-uploader";
import { MuatUploader } from "@/components/muat-uploader";
import { ManifestMotion } from "@/components/ui/manifest-motion";

type ManifestMode = "bongkar" | "muat";

export function ManifestWorkspace() {
  const [mode, setMode] = useState<ManifestMode>("bongkar");
  const [processing, setProcessing] = useState(false);
  const isBongkar = mode === "bongkar";

  return <ManifestMotion key={mode}><div data-motion="workspace" className="grid grid-cols-1 gap-3 md:grid-cols-[32px_minmax(0,1fr)] md:gap-1"><BinderNav disabled={processing} mode={mode} onChange={setMode} /><div className="min-w-0"><div className="mb-4 max-w-3xl sm:mb-5"><p className="mb-3 flex items-baseline gap-1 text-xs font-bold uppercase leading-none tracking-[0.18em] text-[#ea5b3f]"><span>Manifest</span><span data-motion="mode-label" className="inline-block leading-none">{isBongkar ? "bongkar" : "muat"}</span></p><h1 className="max-w-2xl text-4xl font-bold leading-[0.98] tracking-[-0.055em] sm:text-6xl">Bikin manifest siap <span className="block">{isBongkar ? "bongkar" : "muat"}<span className="text-[#ea5b3f]">.</span></span></h1></div>{isBongkar ? <ManifestUploader onProcessingChange={setProcessing} /> : <MuatPanel onProcessingChange={setProcessing} />}</div></div></ManifestMotion>;
}

function BinderNav({ mode, onChange, disabled }: { mode: ManifestMode; onChange: (mode: ManifestMode) => void; disabled?: boolean }) {
  return <aside className="relative min-h-[500px] border-l border-[#b8b1a5] pt-12 max-md:min-h-0 max-md:border-l-0 max-md:border-b max-md:pt-0"><nav aria-label="Jenis manifest" className="absolute right-[calc(100%+1px)] top-12 flex flex-col gap-0 max-md:static max-md:flex-row max-md:pt-1"><button disabled={disabled} data-motion="hover" type="button" aria-pressed={mode === "bongkar"} onClick={() => onChange("bongkar")} className={`flex min-h-28 min-w-10 items-center justify-center rounded-l-2xl px-3 pb-5 pt-5 text-[10px] font-bold uppercase tracking-[0.14em] [writing-mode:vertical-rl] transition max-md:min-h-8 max-md:min-w-0 max-md:flex-1 max-md:flex-row max-md:rounded-t-xl max-md:rounded-l-none max-md:px-3 max-md:py-1 max-md:[writing-mode:horizontal-tb] disabled:pointer-events-none disabled:opacity-50 ${mode === "bongkar" ? "bg-[#d9ff52] text-[#18212b] shadow-[-4px_0_0_#18212b] max-md:shadow-[0_-3px_0_#18212b]" : "text-[#657078] hover:bg-[#eee9df] hover:text-[#18212b]"}`}><PackageOpen className="mb-2 size-3.5 max-md:mb-0 max-md:mr-1.5" />Bongkar</button><button disabled={disabled} data-motion="hover" type="button" aria-pressed={mode === "muat"} onClick={() => onChange("muat")} className={`flex min-h-28 min-w-10 items-center justify-center rounded-l-2xl px-3 pb-5 pt-5 text-[10px] font-bold uppercase tracking-[0.14em] [writing-mode:vertical-rl] transition max-md:min-h-8 max-md:min-w-0 max-md:flex-1 max-md:flex-row max-md:rounded-t-xl max-md:rounded-l-none max-md:px-3 max-md:py-1 max-md:[writing-mode:horizontal-tb] disabled:pointer-events-none disabled:opacity-50 ${mode === "muat" ? "bg-[#d9ff52] text-[#18212b] shadow-[-4px_0_0_#18212b] max-md:shadow-[0_-3px_0_#18212b]" : "text-[#657078] hover:bg-[#eee9df] hover:text-[#18212b]"}`}><FileInput className="mb-2 size-3.5 max-md:mb-0 max-md:mr-1.5" />Muat</button></nav></aside>;
}

function MuatPanel({ onProcessingChange }: { onProcessingChange?: (processing: boolean) => void }) {
  return <div><p data-motion="field-group" className="mb-3 max-w-2xl text-sm leading-6 text-[#657078]">Upload manifest muat, lalu kolom yang tercantum di `field muat.txt` akan disalin ke template muat.</p><MuatUploader onProcessingChange={onProcessingChange} /></div>;
}
