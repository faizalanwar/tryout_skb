# -*- coding: utf-8 -*-
"""Generate SKB Pranata Komputer Ahli Pertama question bank (3 packages x 100 = 300) + 60 flashcards.
Schema is compatible with E:\\temp\\tryout_skd\\src\\types\\index.ts & bankLoader.ts.
"""
import json
import os
import random
import sys
from collections import Counter
from datetime import datetime, timezone

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE)

from scripts.domains import (
    d1_it_enterprise,
    d2_it_service,
    d3_data_mgmt,
    d4_risk_security,
    d5_infrastructure,
    d6_si_multimedia,
)

DOMAINS = [
    (d1_it_enterprise, 22),
    (d2_it_service, 16),
    (d3_data_mgmt, 18),
    (d4_risk_security, 16),
    (d5_infrastructure, 14),
    (d6_si_multimedia, 14),
]

LABELS = ["A", "B", "C", "D", "E"]
BANK_VERSION = "2026.1.0"
REGULATION_VERSION = "2026.1"
REGULATION_NAME = (
    "Surat MenPANRB B/5457/M.SM.01.00/2024 (No. 404) & "
    "KepmenPANRB No. 674/2026"
)

FLASHCARDS = [
    # IT Enterprise (10)
    ("IT Enterprise", "Apa 7 asas SPBE menurut Perpres 95/2018?", "Efektivitas, keterpaduan, kesinambungan, efisiensi, akuntabilitas, interoperabilitas, keamanan.", "Akronim: E-K-K-E-A-I-K (Pasal 2 ayat 2)."),
    ("IT Enterprise", "Apa 6 domain Arsitektur SPBE?", "Proses Bisnis, Data & Informasi, Infrastruktur SPBE, Aplikasi SPBE, Keamanan SPBE, dan Layanan SPBE.", "Dasar penyusunan cetak biru dan Peta Rencana SPBE 5 tahunan."),
    ("IT Enterprise", "Apa aturan pengganti PermenPANRB 59/2020 (Evaluasi SPBE)?", "PermenPANRB Nomor 8 Tahun 2026 tentang Evaluasi Kinerja Pemerintah Digital (Pemdi).", "Dicabut Pasal 12 PermenPANRB 8/2026."),
    ("IT Enterprise", "Apa beda Aplikasi Umum vs Aplikasi Khusus SPBE?", "Umum: standar & bagi pakai lintas instansi. Khusus: kebutuhan unik satu instansi.", "Prioritaskan Aplikasi Umum untuk mencegah silo dan duplikasi anggaran."),
    ("IT Enterprise", "Apa fungsi SPLP dalam SPBE?", "Sistem Penghubung Layanan Pemerintah — jembatan pertukaran data/layanan antar instansi.", "Mencegah integrasi point-to-point yang rapuh."),
    ("IT Enterprise", "Sebutkan 4 domain TOGAF (BDAT)!", "Business, Data, Application, Technology Architecture.", "ADM: Phase B (Business), C (Data/App), D (Tech)."),
    ("IT Enterprise", "Apa beda Governance dan Management di COBIT 2019?", "Governance = EDM (Evaluate, Direct, Monitor). Management = PBRM (APO, BAI, DSS, MEA).", "Governance mengarahkan; Management merencanakan & mengeksekusi."),
    ("IT Enterprise", "Apa instansi pembina Jabatan Fungsional Pranata Komputer?", "Badan Pusat Statistik (BPS).", "PermenPANRB 32/2020 Pasal 1 angka 20 (bagian angka kredit dicabut PermenPANRB 1/2023)."),
    ("IT Enterprise", "Sebutkan 4 pilar utama transformasi digital pemerintahan!", "Tata kelola & regulasi, infrastruktur & integrasi data, layanan berorientasi pengguna, serta SDM & budaya digital.", "Keempat pilar saling menopang agar digitalisasi berkelanjutan."),
    ("IT Enterprise", "Apa rumus ROI investasi TI?", "ROI = ((Manfaat − Investasi) / Investasi) × 100%.", "Pastikan memakai manfaat bersih (selisih) sebagai pembilang."),
    # Manajemen Layanan TI (10)
    ("Manajemen Layanan TI", "Apa beda Utility dan Warranty di ITIL v4?", "Utility = fit for purpose (fungsi). Warranty = fit for use (andal, aman, tersedia, kapasitas cukup).", "Keduanya wajib hadir untuk menciptakan nilai layanan."),
    ("Manajemen Layanan TI", "Sebutkan 4 dimensi Manajemen Layanan ITIL v4!", "Organizations & People, Information & Technology, Partners & Suppliers, Value Streams & Processes.", "Mencegah cara pandang sempit hanya pada teknologi."),
    ("Manajemen Layanan TI", "Apa beda Incident dan Problem?", "Incident = gangguan yang harus segera dipulihkan. Problem = akar penyebab dari satu/lebih insiden.", "Pulihkan layanan dulu, selidiki akar masalah sesudahnya."),
    ("Manajemen Layanan TI", "Apa 3 jenis Change Enablement di ITIL v4?", "Standard (pre-authorized, risiko rendah), Normal (jadwal & otorisasi), Emergency (mendesak/ECAB).", "Cepat tidak berarti tanpa dokumentasi."),
    ("Manajemen Layanan TI", "Apa beda SLA, OLA, dan UC?", "SLA: TI↔Pelanggan. OLA: antar tim TI internal. UC: TI↔Vendor/pemasok eksternal.", "Target OLA dan UC harus ≥ ketatnya SLA."),
    ("Manajemen Layanan TI", "Berapa batas downtime bulanan untuk SLA 99,9% (30 hari)?", "Sekitar 43,2 menit (0,1% × 43.200 menit).", "99%≈7,2 jam; 99,9%≈43 menit; 99,99%≈4,3 menit."),
    ("Manajemen Layanan TI", "Apa itu Watermelon Effect pada SLA?", "Metrik internal tampak hijau (uptime tinggi), tetapi pengalaman pengguna merah (banyak keluhan).", "Tambahkan metrik pengalaman pengguna (XLA)."),
    ("Manajemen Layanan TI", "Apa beda CMDB dan ITAM?", "CMDB: relasi teknis & dependensi antar CI. ITAM: biaya, lisensi, garansi, siklus hidup aset.", "Keduanya saling melengkapi."),
    ("Manajemen Layanan TI", "Apa rumus Availability dari MTBF dan MTTR?", "Availability = MTBF / (MTBF + MTTR) × 100%.", "MTTD=deteksi; MTTR=pulih; MTBF=jeda antar gangguan."),
    ("Manajemen Layanan TI", "Apa arti Shift-Left di Service Desk?", "Memindahkan penyelesaian kasus umum lebih dekat ke pengguna (Tier 0 self-service / Tier 1).", "Mengurangi beban eskalasi ke tim spesialis Tier 2/3."),
    # Pengelolaan Data (10)
    ("Pengelolaan Data", "Apa dasar hukum Satu Data Indonesia pengganti Perpres 39/2019?", "UU Nomor 28 Tahun 2026 tentang Satu Data Indonesia.", "Mencabut Perpres 39/2019 (Pasal 139)."),
    ("Pengelolaan Data", "Sebutkan 4 prinsip utama Satu Data Indonesia!", "Standar Data, Metadata, Interoperabilitas Data, dan Kode Referensi/Data Induk.", "Syarat wajib agar data bisa dibagipakaikan lintas instansi."),
    ("Pengelolaan Data", "Apa beda Produsen Data vs Walidata vs Pembina Data?", "Produsen: menghasilkan data. Walidata: memeriksa & mengelola portal. Pembina: menetapkan standar nasional.", "Di instansi pusat, unit pengelola data dan TI menjalankan fungsi Walidata."),
    ("Pengelolaan Data", "Berapa batas notifikasi kegagalan PDP (UU 27/2022)?", "Paling lambat 3 × 24 jam tertulis sejak diketahui (Pasal 46).", "Wajib disampaikan ke Subjek Data dan lembaga berwenang."),
    ("Pengelolaan Data", "Apa beda Anonimisasi vs Pseudonimisasi?", "Anonimisasi: permanen/tidak bisa dibalik. Pseudonimisasi: masih bisa dikaitkan dengan kunci pemetaan.", "Hapus pengenal langsung untuk mengurangi risiko kebocoran."),
    ("Pengelolaan Data", "Ringkas aturan 1NF, 2NF, 3NF!", "1NF: atomik. 2NF: bebas ketergantungan parsial. 3NF: bebas ketergantungan transitif.", "BCNF: setiap determinan adalah superkey."),
    ("Pengelolaan Data", "Apa beda WHERE dan HAVING di SQL?", "WHERE menyaring baris sebelum GROUP BY; HAVING menyaring kelompok setelah agregasi.", "Logika NULL di SQL wajib memakai IS NULL / IS NOT NULL."),
    ("Pengelolaan Data", "Apa arti sifat ACID pada transaksi basis data?", "Atomicity, Consistency, Isolation, Durability.", "Menjaga keandalan transaksi konkuren & saat gagal sistem."),
    ("Pengelolaan Data", "Apa beda OLTP dan OLAP?", "OLTP: transaksi harian tulis cepat (3NF). OLAP: analitik historis baca agregasi (Star Schema).", "ETL ubah di staging; ELT ubah di dalam cloud warehouse."),
    ("Pengelolaan Data", "Apa itu Idempotency pada pipeline ETL?", "Menjalankan ulang pipeline untuk periode yang sama menghasilkan kondisi akhir sama tanpa duplikasi.", "Kunci penting untuk retry aman saat gangguan."),
    # Manajemen Risiko TI (10)
    ("Manajemen Risiko TI", "Apa definisi Risiko menurut ISO 31000?", "Efek dari ketidakpastian terhadap pencapaian sasaran organisasi.", "Bisa berupa ancaman negatif maupun peluang positif."),
    ("Manajemen Risiko TI", "Apa beda Inherent Risk dan Residual Risk?", "Inherent: risiko sebelum kontrol. Residual: risiko sisa setelah kontrol diterapkan.", "Bandingkan Residual Risk terhadap Risk Appetite."),
    ("Manajemen Risiko TI", "Sebutkan 4 strategi perlakuan risiko negatif!", "Avoid (hindari), Mitigate/Reduce (kurangi), Transfer/Share (alihkan), Accept (terima sadar).", "Akuntabilitas hukum/reputasi tidak sepenuhnya berpindah."),
    ("Manajemen Risiko TI", "Apa rumus SLE dan ALE pada risiko kuantitatif?", "SLE = AV × EF; ALE = SLE × ARO.", "Manfaat bersih kontrol = (ALE_awal − ALE_sisa) − Biaya_kontrol."),
    ("Manajemen Risiko TI", "Apa beda Asset, Vulnerability, Threat?", "Asset: bernilai. Vulnerability: kelemahan internal. Threat: aktor/kejadian pengganggu.", "Risiko timbul saat Threat mengeksploitasi Vulnerability pada Asset."),
    ("Manajemen Risiko TI", "Apa aspek CIA Triad keamanan informasi?", "Confidentiality (kerahasiaan), Integrity (keutuhan), Availability (ketersediaan).", "Bocor=C; diubah=I; lumpuh=A."),
    ("Manajemen Risiko TI", "Bagaimana menyimpan password pengguna dengan aman?", "Hash satu arah lambat (Argon2id/bcrypt) + salt unik per pengguna.", "Jangan plaintext, jangan enkripsi biasa, jangan MD5/SHA-1 polos."),
    ("Manajemen Risiko TI", "Apa beda RTO dan RPO?", "RPO: toleransi kehilangan data (mundur ke belakang). RTO: toleransi downtime (ke depan sampai pulih).", "Uji pemulihan wajib: RTA ≤ RTO."),
    ("Manajemen Risiko TI", "Apa 4 tahap respons insiden NIST SP 800-61?", "Preparation → Detection & Analysis → Containment, Eradication & Recovery → Post-Incident Activity.", "Saat containment, isolasi jaringan tanpa merusak bukti volatil."),
    ("Manajemen Risiko TI", "Apa akronim Threat Modeling STRIDE?", "Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege.", "Dipakai pada tahap desain sistem aman."),
    # Infrastruktur TI (10)
    ("Infrastruktur TI", "Apa beda Switch L2 dan Router L3?", "Switch meneruskan frame berdasar MAC address; Router meneruskan paket berdasar IP address.", "L4 TCP/UDP memakai nomor port."),
    ("Infrastruktur TI", "Berapa usable host untuk CIDR /25, /26, /27?", "/25 = 126 host; /26 = 62 host; /27 = 30 host.", "Rumus IPv4: 2^(32−prefix) − 2."),
    ("Infrastruktur TI", "Sebutkan 3 rentang IP Privat RFC 1918!", "10.0.0.0/8, 172.16.0.0/12 (s.d. 172.31.255.255), 192.168.0.0/16.", "172.32.x.x adalah IP publik!"),
    ("Infrastruktur TI", "Sebutkan 5 port standar wajib hafal!", "SSH 22, DNS 53, HTTP 80, HTTPS 443, PostgreSQL 5432 (MySQL 3306, RDP 3389).", "Gunakan SSH/SFTP/HTTPS, hindari Telnet/FTP/HTTP polos."),
    ("Infrastruktur TI", "Apa beda IDS dan IPS?", "IDS: pasif deteksi & alert. IPS: aktif inline memblokir serangan.", "WAF melindungi aplikasi web Layer 7 (SQLi/XSS)."),
    ("Infrastruktur TI", "Apa beda IaaS, PaaS, dan SaaS?", "IaaS: sewa VM/jaringan. PaaS: runtime/managed platform. SaaS: aplikasi siap pakai.", "Tanggung jawab keamanan selalu model shared responsibility."),
    ("Infrastruktur TI", "Apa beda VM dan Container?", "VM membawa guest OS penuh di atas hypervisor; Container berbagi kernel OS host sehingga jauh lebih ringan.", "Kubernetes mengorkestrasi container lintas cluster."),
    ("Infrastruktur TI", "Hitung kapasitas usable RAID 5 & RAID 10!", "RAID 5 = (N−1)×C (tahan 1 disk). RAID 10 = (N/2)×C (performa & rebuild cepat).", "RAID bukan pengganti backup!"),
    ("Infrastruktur TI", "Apa aturan Backup 3-2-1?", "3 salinan data, 2 media berbeda, 1 offsite (+1 immutable/air-gapped & 0 error restore).", "Uji restore berkala wajib dijalankan."),
    ("Infrastruktur TI", "Apa 3 pilar Observability?", "Metrics (angka tren), Logs (kejadian detail), Traces (jejak request lintas layanan).", "Sinkronisasi NTP wajib agar log akurat."),
    # Sistem Informasi dan Multimedia (10)
    ("Sistem Informasi dan Multimedia", "Apa 3 peran utama dalam Scrum?", "Product Owner (nilai/backlog), Scrum Master (proses/blocker), Developers (eksekusi Increment).", "Cocok saat kebutuhan berubah dan perlu feedback cepat."),
    ("Sistem Informasi dan Multimedia", "Apa beda Black-Box vs White-Box Testing?", "Black-Box: uji fungsi I/O tanpa lihat kode (BVA, UAT). White-Box: uji logika/cabang kode internal.", "Regression test memastikan perubahan baru tak merusak fitur lama."),
    ("Sistem Informasi dan Multimedia", "Apa beda status HTTP 401 dan 403?", "401 Unauthorized = belum login/kredensial salah. 403 Forbidden = sudah login tapi tidak berhak.", "429 = terlalu banyak request (rate limit)."),
    ("Sistem Informasi dan Multimedia", "Apa 3 bagian JWT & bahaya umumnya?", "Header.Payload.Signature. Base64URL bukan enkripsi — jangan taruh rahasia di payload!", "OAuth 2.0 = otorisasi; OIDC = autentikasi."),
    ("Sistem Informasi dan Multimedia", "Apa pencegahan utama SQL Injection & XSS?", "SQLi: Prepared Statements/Parameterized Query. XSS: output encoding, CSP, cookie HttpOnly.", "IDOR/Broken Access Control: selalu cek izin di backend."),
    ("Sistem Informasi dan Multimedia", "Apa beda grafis Vektor dan Raster?", "Vektor (SVG/EPS): persamaan matematis, tajam saat diperbesar. Raster (PNG/JPEG/WebP): piksel tetap.", "Foto=Raster; logo/diagram=Vektor."),
    ("Sistem Informasi dan Multimedia", "Apa beda Lossless vs Lossy?", "Lossless (PNG/FLAC/ZIP): tak ada data hilang. Lossy (JPEG/MP3/H.264): buang detail kecil agar hemat ukuran.", "Gunakan RGB untuk layar, CMYK untuk cetak."),
    ("Sistem Informasi dan Multimedia", "Apa rumus ukuran gambar raster 24-bit uncompressed?", "Lebar × Tinggi × 3 byte (karena 24 bit = 3 byte per piksel).", "Teorema Nyquist: f_max audio akurat = f_sampling / 2."),
    ("Sistem Informasi dan Multimedia", "Apa beda data SIG Vektor dan Raster?", "Vektor: Point, Line, Polygon (GeoJSON/EPSG:4326). Raster: grid piksel (citra satelit/DEM).", "Urutan koordinat GeoJSON: [longitude, latitude]."),
    ("Sistem Informasi dan Multimedia", "Apa 4 prinsip aksesibilitas web WCAG (POUR)?", "Perceivable, Operable, Understandable, Robust.", "Bar Chart wajib sumbu Y mulai dari 0 agar jujur secara visual."),
]


def make_question(pkg_id, num, domain_comp, domain_code, seq, raw, rng):
    subcomp, indicator, difficulty, stem, opts, correct_idx, expl, key_concept, tip, ref = raw
    # Ensure exactly 5 unique options (fix any accidental 6-option tuple safely by asserting)
    assert len(opts) == 5, f"Expected 5 options in {domain_code} #{seq}: {stem[:40]} (got {len(opts)})"
    assert len(set(opts)) == 5, f"Duplicate option in {domain_code} #{seq}: {stem[:40]}"
    # Deterministically shuffle options for balanced A-E distribution
    order = list(range(5))
    rng.shuffle(order)
    shuffled_opts = [opts[i] for i in order]
    new_correct_idx = order.index(correct_idx)
    correct_label = LABELS[new_correct_idx]

    return {
        "id": f"SKB-{domain_code}-{seq:03d}",
        "package_id": pkg_id,
        "number_in_package": num,
        "category": domain_comp,
        "competency": domain_comp,
        "subcompetency": subcomp,
        "indicator": indicator,
        "type": "multiple_choice",
        "difficulty": difficulty,
        "question": {
            "type": "text",
            "content": [{"type": "text", "value": stem}],
        },
        "options": [
            {"id": LABELS[i], "content": [{"type": "text", "value": shuffled_opts[i]}]}
            for i in range(5)
        ],
        "correct_answer": correct_label,
        "explanation": {
            "content": [{"type": "text", "value": expl}],
            "key_concept": key_concept,
            "tip": tip,
        },
        "source_basis": "derived_practice",
        "reference_note": ref,
        "status": "READY",
    }


def main():
    rng = random.Random(20261226)
    out_dir = os.path.join(BASE, "public", "bank")
    pkg_dir = os.path.join(out_dir, "packages")
    os.makedirs(pkg_dir, exist_ok=True)

    pkg_counts_total = [
        len(d1_it_enterprise.QUESTIONS),
        len(d2_it_service.QUESTIONS),
        len(d3_data_mgmt.QUESTIONS),
        len(d4_risk_security.QUESTIONS),
        len(d5_infrastructure.QUESTIONS),
        len(d6_si_multimedia.QUESTIONS),
    ]
    # Use prioritized selection when a domain has surplus questions:
    # keep all `hard` and thin-regulation/core subtopics first, trim excess easy/medium evenly
    PRIORITY_SUBS = {
        "Evaluasi Pemerintah Digital (PermenPANRB 8/2026)",
        "Satu Data Indonesia (UU 28/2026)",
        "Pelindungan Data Pribadi (UU 27/2022)",
        "Tata Kelola SPBE (Perpres 95/2018)",
        "Tata Kelola & Transformasi Digital Instansi",
    }
    domain_pools = []
    for mod, per_pkg in DOMAINS:
        qs = list(mod.QUESTIONS)
        target = per_pkg * 3
        if len(qs) > target:
            def _rank(q):
                sub, diff = q[0], q[2]
                is_prio = 0 if sub in PRIORITY_SUBS else 1
                diff_rank = {"hard": 0, "medium": 1, "easy": 2}.get(diff, 3)
                return (is_prio, diff_rank)
            ranked = sorted(enumerate(qs), key=lambda pair: (_rank(pair[1]), pair[0]))
            keep_idx = {idx for idx, _ in ranked[:target]}
            qs = [q for idx, q in enumerate(qs) if idx in keep_idx]
        assert len(qs) == target, f"{mod.COMPETENCY}: {len(qs)} != {target}"
        # Stratified spread by difficulty so every package has similar easy/medium/hard ratio
        easy = [q for q in qs if q[2] == "easy"]
        med = [q for q in qs if q[2] == "medium"]
        hard = [q for q in qs if q[2] == "hard"]
        rng.shuffle(easy)
        rng.shuffle(med)
        rng.shuffle(hard)
        ordered = easy + med + hard
        buckets = [[], [], []]
        for idx, q in enumerate(ordered):
            buckets[idx % 3].append(q)
        for b in buckets:
            rng.shuffle(b)
        domain_pools.append((mod.COMPETENCY, mod.CODE, buckets))

    manifest_packages = []
    counts_by_comp = Counter()
    answer_dist = Counter()
    diff_dist = Counter()
    all_ids = set()
    all_stems = set()
    total_q = 0

    seq_by_code = Counter()
    pkg_titles = [
        ("SKB-01", "Tryout SKB Prakom 01 — Fokus Tata Kelola & SPBE", "Simulasi CAT 100 soal (90 menit) mengacu kisi-kisi resmi No. 404 & fokus Tata Kelola SPBE."),
        ("SKB-02", "Tryout SKB Prakom 02 — Fokus Integrasi & Data", "Simulasi CAT 100 soal (90 menit) berimbang lintas 6 kompetensi teknis Pranata Komputer Ahli Pertama."),
        ("SKB-03", "Tryout SKB Prakom 03 — Simulasi Akhir Komprehensif", "Simulasi CAT 100 soal (90 menit) termasuk pembaruan regulasi UU 28/2026 & PermenPANRB 8/2026."),
    ]

    for p_idx in range(3):
        pkg_id, title, desc = pkg_titles[p_idx]
        questions = []
        num = 1
        comp_counts_pkg = {}
        for comp, code, buckets in domain_pools:
            comp_counts_pkg[comp] = len(buckets[p_idx])
            for raw in buckets[p_idx]:
                seq_by_code[code] += 1
                q = make_question(pkg_id, num, comp, code, seq_by_code[code], raw, rng)
                assert q["id"] not in all_ids, f"Duplicate ID: {q['id']}"
                stem_key = q["question"]["content"][0]["value"].strip().lower()
                assert stem_key not in all_stems, f"Duplicate stem: {stem_key[:60]}"
                all_ids.add(q["id"])
                all_stems.add(stem_key)
                questions.append(q)
                counts_by_comp[comp] += 1
                answer_dist[q["correct_answer"]] += 1
                diff_dist[q["difficulty"]] += 1
                num += 1
                total_q += 1

        assert len(questions) == 100, f"{pkg_id} has {len(questions)} != 100"
        pkg_file = f"bank/packages/{pkg_id.lower()}.json"
        pkg_payload = {
            "id": pkg_id,
            "title": title,
            "bankVersion": BANK_VERSION,
            "questions": questions,
        }
        with open(os.path.join(BASE, "public", pkg_file), "w", encoding="utf-8") as f:
            json.dump(pkg_payload, f, ensure_ascii=False, indent=2)

        manifest_packages.append({
            "id": pkg_id,
            "title": title,
            "description": desc,
            "order": p_idx + 1,
            "totalQuestions": 100,
            "durationMinutes": 90,
            "maxScore": 500,
            "correctScore": 5,
            "wrongScore": 0,
            "file": pkg_file,
            "countsByCompetency": comp_counts_pkg,
            "difficultyProfile": "Campuran proporsional (Mudah/Sedang/HOTS)",
        })

    manifest = {
        "bankVersion": BANK_VERSION,
        "regulationVersion": REGULATION_VERSION,
        "regulationName": REGULATION_NAME,
        "targetAgency": "Umum / Instansi Pemerintah",
        "targetRole": "Pranata Komputer Ahli Pertama (UMUM)",
        "targetLocation": "Bidang Tata Kelola SPBE dan Transformasi Digital",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "totalPackages": len(manifest_packages),
        "totalQuestions": total_q,
        "countsByCategory": dict(counts_by_comp),
        "countsByCompetency": dict(counts_by_comp),
        "statusCounts": {"READY": total_q},
        "packages": manifest_packages,
    }
    with open(os.path.join(out_dir, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    flashcards_payload = [
        {
            "id": f"FC-SKB-{i+1:03d}",
            "category": cat,
            "competency": cat,
            "front": front,
            "back": back,
            "explanation": exp,
        }
        for i, (cat, front, back, exp) in enumerate(FLASHCARDS)
    ]
    with open(os.path.join(out_dir, "flashcards.json"), "w", encoding="utf-8") as f:
        json.dump(flashcards_payload, f, ensure_ascii=False, indent=2)

    # Summary checks
    assert total_q == 300
    assert len(flashcards_payload) == 60
    print(f"OK: {len(manifest_packages)} packages, {total_q} unique questions, {len(flashcards_payload)} flashcards")
    print("Competencies:", dict(counts_by_comp))
    print("Difficulty:", dict(diff_dist))
    print("Answer keys:", dict(sorted(answer_dist.items())))


if __name__ == "__main__":
    main()
