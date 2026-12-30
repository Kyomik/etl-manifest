# ManifestFlow

ManifestFlow adalah aplikasi web untuk mengubah manifest Excel menjadi format manifest Bongkar dan Muat yang siap diperiksa dan diunggah ke sistem tujuan.

## Fitur

- Upload manifest `.xls` atau `.xlsx`.
- Validasi ukuran file maksimal 20 MB.
- Pengisian parameter yang berlaku ke seluruh baris manifest.
- Mapping kolom manifest ke template bongkar.
- Dukungan dua format input bongkar: format sumber lama dan format pre-filled MAN.43 2026.
- Format MAN.43 2026 langsung disalin ke template tanpa input manual di web.
- Workflow Muat dengan mapping pure copy dari kolom sumber ke template muat.
- Konversi `WEIGHT` dari kilogram ke ton dengan tiga angka desimal.
- Download hasil dalam format `.xlsx`.
- Nilai form tersimpan saat refresh dan dihapus setelah proses berhasil.
- Navigasi workflow `Bongkar` dan `Muat` dengan gaya binder.

Contoh konversi TON:

```text
12000 kg -> 12.000
21280 kg -> 21.280
500 kg   -> 0.500
```

## Menjalankan secara lokal

Persyaratan:

- Node.js 20 atau lebih baru.
- pnpm 10 atau lebih baru.

Install dependency:

```bash
pnpm install
```

Jalankan development server:

```bash
pnpm dev
```

Buka `http://localhost:3000`.

Konfigurasi environment dapat disalin dari `.env.example`. Batas upload, nama
sheet, template runtime, dan prefix nama file hasil tidak perlu ditulis ulang
di source code. Nilai bisnis seperti opsi dropdown tetap mengikuti template
Excel dan aturan domain.

## Script

```bash
pnpm dev       # Development server
pnpm lint      # ESLint
pnpm build     # Production build
pnpm start     # Menjalankan production build
```

## Struktur project

```text
app/
  api/manifest/process/       Route Handler untuk proses Excel
  page.tsx                    Halaman utama

components/
  manifest/                   Komponen workflow manifest dan hook processing
  ui/                         Primitive design system
  manifest-workspace.tsx     Navigasi Bongkar/Muat

features/manifest/
  domain/                     Tipe dan aturan bisnis mapping
  application/                Use case dan parsing input
  infrastructure/             Adapter SheetJS dan ExcelJS

assets/                       Template Excel dan contoh manifest
docs/                         Dokumentasi arsitektur dan prinsip UI
```

## Arsitektur

Alur utama:

```text
Browser
  -> POST /api/manifest/process
  -> parse parameter
  -> deteksi format bongkar atau muat
  -> baca manifest dengan SheetJS
  -> terapkan field rules / copy rules
  -> tulis template dengan ExcelJS
  -> download hasil .xlsx
```

Use case `ProcessManifest` tidak bergantung langsung pada library Excel. Ia menggunakan interface `ManifestReader` dan `ManifestTemplateWriter`, sehingga adapter Excel dapat diganti atau di-mock untuk testing.

Mapping kolom berada di:

```text
features/manifest/domain/field-rules.ts
```

Menambahkan mapping baru dilakukan melalui aturan deklaratif tersebut. Bongkar
menggunakan parameter manualnya sendiri, sedangkan muat menyalin seluruh kolom
yang cocok berdasarkan header.

### Format bongkar

1. **Format lama** — menggunakan sumber seperti `MANIFEST KM. MAN.xls` dengan
   sheet `PPO` dan kolom `NO`, `CONTAINER`, `WEIGHT`, dan sebagainya. Format ini tetap meminta
   parameter manual di web, lalu menerapkan mapping serta default bisnis bongkar.
2. **Format MAN.43 2026** — file seperti
   `MANIFEST BONGKAR MAN.43 2026.xls` pada sheet `container` sudah memiliki kolom target dan data yang
   siap dipindahkan. Aplikasi menyembunyikan input manual dan menyalin nilai
   berdasarkan header ke template bongkar resmi. Backend juga mengenali format
   ini berdasarkan struktur header jika nama file diubah.

Kedua jalur tetap menghasilkan `.xlsx` dari template resmi, sehingga style,
dropdown, validasi, dan sheet pendukung tetap dipertahankan.

### Format muat

Workflow **Muat** menggunakan file sumber dengan sheet `container-muat`.
Seluruh kolom yang cocok dengan header template disalin ke hasil berdasarkan
nama header, tanpa parameter manual bongkar atau default bisnis bongkar.

Hasil Muat ditulis ke template `assets/format muat.xlsx`, sheet
`container-muat`. Aplikasi tetap mempertahankan style, dropdown, validasi, dan
sheet pendukung template. File sumber `.xls` maupun `.xlsx` diterima, sedangkan
file hasil selalu diunduh sebagai `.xlsx`.

Template muat yang dipakai saat ekspor adalah `assets/format muat.xlsx` pada
sheet `container-muat`. File `.xls` dan `.xlsx` sama-sama diterima sebagai
sumber upload; hasil selalu `.xlsx` agar struktur template, style, validasi,
dan sheet pendukung tetap terjaga.

### Tiga workflow dan pembagian tanggung jawab

Project ini memiliki tiga workflow:

```text
bongkarManualProcessor    = PPO -> container        + bongkarManualColumnConfig
bongkarPrefilledProcessor = container -> container  + bongkarPrefilledColumnConfig
muatPrefilledProcessor    = container-muat -> container-muat + muatPrefilledColumnConfig
```

Ketiganya memakai class `ProcessManifest` yang sama, tetapi masing-masing diberi
reader, writer, dan aturan kolom yang sesuai. `ManifestFormatClassifier` memilih
format bongkar berdasarkan struktur sheet dan header, bukan nama file. Mode muat
langsung memakai workflow `muatPrefilled`.

`manifestServerConfig.sheets` menyimpan nama source sheet dan target sheet untuk
setiap workflow. `manualManifestReaderOptions` memvalidasi `NO`, `CONTAINER`, dan
`WEIGHT`, sedangkan `prefilledManifestReaderOptions` memvalidasi header prefilled
dan menyediakan fallback berdasarkan posisi kolom di file upload.

## Aturan input penting

- File harus berekstensi `.xls` atau `.xlsx`.
- Ukuran file maksimal 20 MB.
- Alamat shipper dan pelabuhan asal diisi otomatis sebagai `SURABAYA`.
- Karakter `&` ditolak pada input teks yang divalidasi.
- Alamat shipper dan pelabuhan asal tidak lagi diinput manual.
- `WEIGHT` dikonversi dari kilogram ke ton.
- Nilai TON ditulis sebagai teks dengan tiga angka desimal dan titik sebagai separator desimal.

## Deployment ke Vercel

1. Push repository ke GitHub.
2. Import repository tersebut di Vercel.
3. Gunakan pengaturan default Next.js.
4. Jika Vercel meminta command, gunakan:

```text
Install command: pnpm install
Build command: pnpm build
```

Folder `assets/` harus tetap masuk repository karena template Excel dibaca saat route processing berjalan. Sumber resmi yang dipakai adalah `format bongkar.xlsx` hasil konversi dari `format bongkar.xls`. Keduanya disimpan sebagai referensi. Jika validasi Excel extension tidak terbaca oleh ExcelJS, opsi dropdown akan dicerminkan dari sheet `jenis_kemasan` milik template, bukan dari daftar hardcode aplikasi.

## Catatan production

Pemrosesan Excel saat ini berjalan synchronous dalam satu request. Template Excel yang besar atau manifest dengan banyak baris dapat membutuhkan waktu cukup lama dan berisiko terkena batas waktu serverless Vercel.

Untuk skala lebih besar, alur yang direkomendasikan:

```text
upload -> create processing job -> background worker -> object storage -> download result
```

## License

Private project.
