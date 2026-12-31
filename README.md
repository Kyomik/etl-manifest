# ManifestFlow

ManifestFlow adalah aplikasi web untuk mengubah file manifest menjadi workbook `.xlsx` yang siap diperiksa dan diunggah ke sistem tujuan. Aplikasi menyediakan dua mode: **Bongkar** dan **Muat**.

## Fitur

- Menerima file `.xls`, `.xlsx`, dan `.ods` hingga 20 MB.
- Menghasilkan file `.xlsx` berdasarkan template resmi.
- Mempertahankan style, dropdown, validasi, dan sheet pendukung pada template.
- Menyimpan nilai form Bongkar saat halaman di-refresh.
- Mengonversi `WEIGHT` dari kilogram ke `TON` dengan tiga angka desimal.

## Cara kerja

1. Pilih mode `Bongkar` atau `Muat`.
2. Upload file manifest.
3. Isi parameter tambahan jika mode Bongkar menggunakan format manual.
4. Klik proses.
5. Download hasil dalam format `.xlsx`.

## Format input

### Bongkar

Bongkar mendukung dua format input.

- **Format manual**: sumber biasanya memiliki sheet `PPO` dan kolom seperti `NO`, `CONTAINER`, dan `WEIGHT`. Pengguna mengisi nama barang, jenis kemasan, tipe container, status, dan atribut terkait lainnya. Nilai default bisnis seperti alamat dan pelabuhan diterapkan saat proses.
- **Format prefilled MAN.43 2026**: sumber sudah memiliki kolom target pada sheet `container`. Aplikasi mendeteksi format dari struktur header, lalu menyalin data ke template Bongkar tanpa meminta parameter manual.

Untuk format manual, `WEIGHT` dapat menggunakan separator desimal koma atau titik. Hasil `TON` ditulis sebagai teks dengan separator desimal titik, misalnya `12000` kg menjadi `12.000`.

### Muat

Muat menggunakan sumber dengan sheet `container-muat`. Kolom yang cocok dengan header template disalin berdasarkan nama header. Mode ini tidak menggunakan parameter manual Bongkar atau default bisnis Bongkar.

## Persyaratan input

- Ekstensi file: `.xls`, `.xlsx`, atau `.ods`.
- Ukuran maksimum: 20 MB.
- Untuk Bongkar manual, `Nama barang` wajib diisi dan tidak boleh mengandung `&`.
- Nilai pilihan form harus berasal dari opsi yang tersedia di aplikasi.

## Menjalankan secara lokal

Persyaratan:

- Node.js 20 atau lebih baru.
- pnpm 10 atau lebih baru.

Install dependency dan jalankan development server:

```bash
pnpm install
pnpm dev
```

Buka `http://localhost:3000`.

Perintah yang tersedia:

```bash
pnpm dev       # Development server
pnpm lint      # ESLint
pnpm build     # Production build
pnpm start     # Menjalankan production build
```

## Konfigurasi

Salin `.env.example` bila perlu mengubah konfigurasi default. Variabel yang tersedia:

| Variabel | Default | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_MANIFEST_MAX_UPLOAD_MB` | `20` | Batas ukuran upload dalam MB |
| `MANIFEST_TEMPLATE_FILE` | `format bongkar.xlsx` | Template Bongkar |
| `MANIFEST_MUAT_TEMPLATE_FILE` | `format muat.xlsx` | Template Muat |
| `MANIFEST_SOURCE_SHEET` | `PPO` | Sheet sumber Bongkar manual |
| `MANIFEST_BONGKAR_PREFILLED_SOURCE_SHEET` | `container` | Sheet sumber Bongkar prefilled |
| `MANIFEST_MUAT_SOURCE_SHEET` | `container-muat` | Sheet sumber Muat |
| `MANIFEST_TARGET_SHEET` | `container` | Sheet target Bongkar |
| `MANIFEST_MUAT_TARGET_SHEET` | `container-muat` | Sheet target Muat |
| `MANIFEST_PACKAGING_SHEET` | `jenis_kemasan` | Sheet opsi jenis kemasan |
| `MANIFEST_OUTPUT_PREFIX` | `manifest-bongkar` | Prefix nama file hasil Bongkar |
| `MANIFEST_MUAT_OUTPUT_PREFIX` | `manifest-muat` | Prefix nama file hasil Muat |

## Struktur project

```text
app/
  api/manifest/classify/       Deteksi format Bongkar
  api/manifest/process/        Proses dan unduh hasil
  page.tsx                     Halaman utama

components/
  manifest/                    UI workflow dan hook processing
  ui/                          Komponen antarmuka bersama

features/manifest/
  manifest-workflows.ts        Composition root untuk seluruh workflow
  domain/                      Tipe dan aturan mapping
  application/                 Use case dan parsing input
  infrastructure/              Reader SheetJS dan writer ExcelJS

assets/                        Template dan fixture manifest
config/                        Konfigurasi upload dan workbook
docs/                          Dokumentasi arsitektur
```

## Arsitektur pemrosesan

```text
Browser
  -> POST /api/manifest/classify  (Bongkar)
  -> POST /api/manifest/process
  -> baca baris sumber dengan SheetJS
  -> terapkan mapping rules
  -> tulis template dengan ExcelJS
  -> download .xlsx
```

`ProcessManifest` bekerja melalui interface `ManifestReader` dan `ManifestTemplateWriter`, sehingga aturan bisnis tidak bergantung langsung pada SheetJS atau ExcelJS. Mapping kolom didefinisikan secara deklaratif di:

```text
features/manifest/domain/field-rules.ts
```

Tiga processor menggunakan use case yang sama dengan reader, writer, dan aturan kolom yang berbeda:

```text
bongkarManualProcessor    = PPO -> container
bongkarPrefilledProcessor = container -> container
muatPrefilledProcessor    = container-muat -> container-muat
```

Definition workflow berada di `features/manifest/manifest-workflows.ts`. Workflow baru menambahkan format, reader, rules, processor, dan parser settings di registry tersebut tanpa mengubah `ProcessManifest`.

Upload diproses secara synchronous dalam satu request dan tidak disimpan oleh aplikasi setelah request selesai.

## Deployment ke Vercel

1. Push repository ke GitHub.
2. Import repository ke Vercel.
3. Gunakan pengaturan Next.js default.
4. Jika diminta, gunakan:

```text
Install command: pnpm install
Build command: pnpm build
```

Folder `assets/` wajib ikut ter-deploy karena template dibaca saat request berjalan.

## Batasan production

Pemrosesan saat ini synchronous. File besar atau jumlah baris yang banyak dapat mendekati batas waktu serverless. Jika kebutuhan skala meningkat, alurnya dapat dipindahkan ke job background tanpa mengubah `ProcessManifest` atau aturan mapping:

```text
upload -> create job -> worker -> object storage -> status/download
```

## License

Private project.
