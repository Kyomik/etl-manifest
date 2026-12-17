import type { RefObject } from "react";
import { FileSpreadsheet, UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = { file: File | null; onSelect: (file: File | undefined) => void; onRemove: () => void; inputRef: RefObject<HTMLInputElement | null>; disabled?: boolean };

export function ManifestDropzone({ file, onSelect, onRemove, inputRef, disabled = false }: Props) {
  if (!file) return <button data-motion="hover" type="button" disabled={disabled} onClick={() => inputRef.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); onSelect(event.dataTransfer.files[0]); }} className="group flex min-h-28 w-full flex-col items-center justify-center border border-dashed border-[#b8b1a5] bg-[#eee9df] px-4 text-center transition hover:border-[#ea5b3f] hover:bg-[#e8e1d5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea5b3f] disabled:pointer-events-none disabled:opacity-50"><span className="mb-2 grid size-9 place-items-center rounded-full bg-[#d9ff52] text-[#18212b] transition group-hover:rotate-6"><UploadCloud className="size-5" /></span><span className="text-sm font-semibold text-[#18212b]">Pilih atau tarik file</span><span className="mt-1 text-xs text-[#657078]">Manifest Excel</span></button>;
  return <div data-motion="hover" className={`flex items-center gap-3 border border-[#b8b1a5] bg-[#eee9df] p-3 ${disabled ? "opacity-50" : ""}`}><div className="grid size-9 place-items-center rounded-full bg-[#d9ff52] text-[#18212b]"><FileSpreadsheet className="size-5" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[#18212b]">{file.name}</p><p className="mt-0.5 text-xs text-[#657078]">{(file.size / 1024 / 1024).toFixed(2)} MB</p></div><Button disabled={disabled} type="button" variant="ghost" size="icon-sm" aria-label="Hapus file" onClick={onRemove}><X /></Button></div>;
}
