const DEFAULT_MAX_UPLOAD_MB = 20;

function positiveNumber(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const manifestConfig = {
  maxUploadMb: positiveNumber(process.env.NEXT_PUBLIC_MANIFEST_MAX_UPLOAD_MB, DEFAULT_MAX_UPLOAD_MB),
  acceptedExtensions: ["xls", "xlsx"] as const,
};

export const maxManifestUploadBytes = manifestConfig.maxUploadMb * 1024 * 1024;

export function isSupportedManifestFile(name: string) {
  return new RegExp(`\\.(${manifestConfig.acceptedExtensions.join("|")})$`, "i").test(name);
}

