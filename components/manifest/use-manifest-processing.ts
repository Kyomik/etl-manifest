"use client";

import { useEffect, useRef, useState } from "react";
import { isSupportedManifestFile, maxManifestUploadBytes } from "@/config/manifest";
import type { ManualManifestSettings } from "@/features/manifest/domain/types";

export type ProcessingStatus = "idle" | "processing" | "success" | "error";

const initialSettings: ManualManifestSettings = { packageType: "06", cargoName: "", containerType: "DRY", cargoStatus: "FCL", hazardous: "N", shipperAddress: "", disturbing: "N", originPort: "", minerbaStatus: "N" };
const SETTINGS_STORAGE_KEY = "manifestflow:manual-settings";

export function useManifestProcessing() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<ProcessingStatus>("idle");
  const [message, setMessage] = useState("");
  const [settings, setSettings] = useState(initialSettings);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  useEffect(() => {
    let savedSettings: Partial<ManualManifestSettings> | undefined;
    try {
      const saved = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) savedSettings = JSON.parse(saved) as Partial<ManualManifestSettings>;
    } catch { /* Browser storage is optional. */ }
    queueMicrotask(() => { if (savedSettings) setSettings({ ...initialSettings, ...savedSettings }); setSettingsLoaded(true); });
  }, []);

  useEffect(() => {
    if (!settingsLoaded) return;
    if (Object.values(settings).some(Boolean)) window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    else window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
  }, [settings, settingsLoaded]);

  const updateSetting = <K extends keyof ManualManifestSettings>(key: K, value: ManualManifestSettings[K]) => setSettings((current) => ({ ...current, [key]: value }));
  const showError = (error: string) => { setStatus("error"); setMessage(error); };
  const dismissMessage = () => { setStatus("idle"); setMessage(""); };

  function selectFile(nextFile: File | undefined) {
    if (!nextFile) return;
    if (!isSupportedManifestFile(nextFile.name)) return showError("Gunakan file Excel berformat .xls atau .xlsx.");
    if (nextFile.size > maxManifestUploadBytes) return showError(`Ukuran file maksimal ${maxManifestUploadBytes / 1024 / 1024} MB.`);
    setFile(nextFile); setStatus("idle"); setMessage("");
  }

  async function processFile() {
    if (!file || !settings.cargoName.trim() || !settings.shipperAddress.trim() || !settings.originPort.trim()) return;
    setStatus("processing"); setMessage("");
    try {
      const body = new FormData(); body.set("manifest", file);
      Object.entries(settings).forEach(([key, value]) => body.set(key, value));
      const response = await fetch("/api/manifest/process", { method: "POST", body });
      if (!response.ok) { const data = (await response.json()) as { error?: string }; throw new Error(data.error ?? "File belum dapat diproses."); }
      const url = URL.createObjectURL(await response.blob()); const link = document.createElement("a");
      link.href = url; link.download = "manifest-bongkar-terisi.xlsx"; document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
      setStatus("success"); setMessage(`${response.headers.get("X-Processed-Rows") ?? "0"} baris berhasil diproses. File hasil telah diunduh.`);
      setFile(null); setSettings(initialSettings); if (inputRef.current) inputRef.current.value = "";
    } catch (error) { showError(error instanceof Error ? error.message : "Terjadi kesalahan saat memproses file."); }
  }

  function removeFile() { setFile(null); setStatus("idle"); setMessage(""); if (inputRef.current) inputRef.current.value = ""; }
  const ready = Boolean(file && settings.cargoName.trim() && settings.shipperAddress.trim() && settings.originPort.trim());
  return { inputRef, file, status, message, settings, ready, selectFile, removeFile, processFile, updateSetting, dismissMessage };
}
