# Tryout SKB Prakom 2026

Aplikasi latihan CAT SKB CPNS 2026 untuk formasi **Pranata Komputer Ahli Pertama**. Jalan 100% offline, riwayat dan progres tersimpan lokal di SQLite.

## Preview

Tampilan HP (mode gelap):

<img src="docs/screenshots/home-mobile.png" alt="Beranda HP" width="280" />

Tampilan layar lebar / Smart TV (pakai navigation rail samping + fokus remote D-Pad):

![Beranda layar lebar](docs/screenshots/home-wide.png)

Mode CBT lewat browser laptop (start server langsung dari HP, satu jaringan Wi-Fi/hotspot):

![Lobby CBT Browser](docs/screenshots/cbt-laptop.png)

![Ujian CBT Browser](docs/screenshots/cbt-exam.png)

## Isi repo

- **3 paket tryout** (`SKB-01` s.d. `SKB-03`), masing-masing 100 soal, durasi 90 menit, benar +5 / salah atau kosong 0 (maks 500).
- **6 domain kisi-kisi No. 404**: IT Enterprise, Pengelolaan Data, Manajemen Layanan TI, Manajemen Risiko TI, Infrastruktur TI, dan Sistem Informasi & Multimedia.
- **60 flashcard**, bookmark soal, bank soal + filter kunci, analitik per kompetensi, target harian, export PDF hasil tryout, backup/restore lokal.
- **Filter pembahasan lengkap**: Semua, Benar, Salah, Kosong, atau per domain.
- **Buka di Browser (CBT LAN)**: nyalakan server lokal port 8080 dari HP lalu buka `http://<ip-hp>:8080` di laptop. Mendukung shortcut `A–E`, `←/→`, dan `R` (ragu-ragu).
- **Support Android TV / Smart TV**: manifest Leanback + banner TV, fokus remote jelas, layout melebar sampai 1440px, shortcut `PageUp`/`PageDown` (`[`/`]`).
- Regulasi acuan per Desember 2026 ada di `docs/REGULATION_VERIFICATION.md` dan peta distribusi soal di `docs/COVERAGE_MATRIX.md`.

## Jalankan lokal

```bash
npm install
npm run dev
```

Build web & Android APK:

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

Kalau mesin RAM terbatas, jalankan Gradle dengan `--no-daemon --max-workers=1`.

Regenerasi & validasi bank soal:

```bash
python scripts/generate_bank.py
python scripts/validate_bank.py
```

## Catatan

- Semua data latihan disimpan lokal di perangkat (tidak ada backend atau login).
- Hasil pengerjaan dari mode CBT browser laptop cuma sesi langsung di tab browser, tidak masuk ke database SQLite HP.
- Server LAN berhenti otomatis kalau aplikasi ditutup atau tombol Stop ditekan.
