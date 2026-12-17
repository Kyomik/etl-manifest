"use client";

import { Download, LoaderCircle } from "lucide-react";
import { manifestConfig } from "@/config/manifest";
import { Button } from "@/components/ui/button";
import { ManifestDropzone } from "@/components/manifest/manifest-dropzone";
import { ManifestStatus } from "@/components/manifest/manifest-status";
import { useManifestProcessing } from "@/components/manifest/use-manifest-processing";

export function MuatUploader({ onProcessingChange }: { onProcessingChange?: (processing: boolean) => void }) {
  const { inputRef, file, status, message, ready, selectFile, removeFile, processFile, dismissMessage } = useManifestProcessing({ mode: "muat", onProcessingChange });

  return <div data-motion="panel" className="flex max-w-3xl flex-col border-y border-[#d8d2c7] py-4 sm:py-5">
    <input ref={inputRef} disabled={status === "processing"} className="sr-only" type="file" accept={manifestConfig.acceptedExtensions.map((extension) => `.${extension}`).join(",")} onChange={(event) => selectFile(event.target.files?.[0])} />
    <form onSubmit={(event) => { event.preventDefault(); void processFile(); }}>
      <ManifestDropzone disabled={status === "processing"} file={file} inputRef={inputRef} onSelect={selectFile} onRemove={removeFile} />
      <p className="mt-2 text-xs text-[#657078]">Maksimal {manifestConfig.maxUploadMb} MB · kolom disalin sesuai `field muat.txt`</p>
      <Button data-motion="hover" type="submit" size="lg" className="mt-6 w-full rounded-full bg-[#18212b] text-[#f4f1ea] hover:bg-[#ea5b3f]" disabled={!ready || status === "processing"}>
        {status === "processing" ? <LoaderCircle className="animate-spin" /> : <Download />}
        {status === "processing" ? "Memproses manifest..." : "Proses dan unduh hasil"}
      </Button>
    </form>
    {message && status !== "processing" && <ManifestStatus status={status === "success" ? "success" : "error"} message={message} onDismiss={dismissMessage} />}
  </div>;
}
