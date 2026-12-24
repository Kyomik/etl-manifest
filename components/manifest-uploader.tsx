"use client";

import { Download, LoaderCircle } from "lucide-react";
import { manifestConfig } from "@/config/manifest";
import { Button } from "@/components/ui/button";
import { ManifestDropzone } from "@/components/manifest/manifest-dropzone";
import { ManifestSettingsForm } from "@/components/manifest/manifest-settings-form";
import { ManifestStatus } from "@/components/manifest/manifest-status";
import { useManifestProcessing } from "@/components/manifest/use-manifest-processing";

export function ManifestUploader({ onProcessingChange }: { onProcessingChange?: (processing: boolean) => void }) {
  const { inputRef, file, status, message, format, settings, ready, selectFile, removeFile, processFile, updateSetting, dismissMessage } = useManifestProcessing({ onProcessingChange });
  const isPrefilled = format === "bongkar-prefilled";

  return <div data-motion="panel" className="flex flex-col border-y border-[#d8d2c7] py-4 sm:py-5">
    <input ref={inputRef} disabled={status === "processing"} className="sr-only" type="file" accept={manifestConfig.acceptedExtensions.map((extension) => `.${extension}`).join(",")} onChange={(event) => selectFile(event.target.files?.[0])} />
    <form autoComplete="on" onSubmit={(event) => { event.preventDefault(); void processFile(); }}>
      <div className="grid gap-7 md:grid-cols-[minmax(240px,0.9fr)_minmax(0,1.1fr)] md:items-start md:gap-x-10">
        <div>
          <ManifestDropzone disabled={status === "processing"} file={file} inputRef={inputRef} onSelect={selectFile} onRemove={removeFile} />
          <p className="mt-2 text-xs text-[#657078]">Maksimal {manifestConfig.maxUploadMb} MB</p>
          {!isPrefilled && <div className="mt-6"><ManifestSettingsForm disabled={status === "processing"} settings={settings} onChange={updateSetting} variant="primary" /></div>}
        </div>
        {!isPrefilled ? <div className="md:self-end"><ManifestSettingsForm disabled={status === "processing"} settings={settings} onChange={updateSetting} variant="secondary" /></div> : <div className="rounded-xl border border-[#b8b1a5] bg-[#d9ff52] p-4 text-sm text-[#18212b] md:self-end"><p className="font-bold">Format MAN.43 terdeteksi</p><p className="mt-1 text-xs leading-relaxed">Kolom sudah terisi sesuai format bongkar. Sistem akan menyalin data tanpa input manual.</p></div>}
      </div>
      <div className="mt-6 grid md:grid-cols-[minmax(240px,0.9fr)_minmax(0,1.1fr)] md:gap-x-10">
        <div aria-hidden="true" />
        <Button data-motion="hover" type="submit" size="lg" className="w-full rounded-full bg-[#18212b] text-[#f4f1ea] hover:bg-[#ea5b3f]" disabled={!ready || status === "processing"}>
          {status === "processing" ? <LoaderCircle className="animate-spin" /> : <Download />}
          {status === "processing" ? "Memproses manifest..." : "Proses dan unduh hasil"}
        </Button>
      </div>
    </form>
    {message && status !== "processing" && <ManifestStatus status={status === "success" ? "success" : "error"} message={message} onDismiss={dismissMessage} />}
  </div>;
}
