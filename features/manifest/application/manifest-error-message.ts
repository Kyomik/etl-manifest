const GENERIC_MANIFEST_ERROR = "File tidak sesuai dengan format manifest yang didukung.";

/** Keep implementation details from Excel adapters out of the user-facing UI. */
export function toManifestUserMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (message.endsWith("wajib diisi.") || message.endsWith("tidak boleh mengandung karakter &.") || message.endsWith("tidak valid.")) {
    return message;
  }
  return GENERIC_MANIFEST_ERROR;
}
