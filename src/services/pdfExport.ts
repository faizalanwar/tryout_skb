import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { jsPDF } from 'jspdf';
import { CATEGORY_LIST, CATEGORY_SHORT, getPassingTrack } from '../config/regulation';
import { CompetencyBreakdown, ExamResult, ImmutableResultItem } from '../types';
import { formatDurationLabel } from './timer';

function safeParseArray<T>(raw: string): T[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export async function exportResultPdf(result: ExamResult): Promise<string> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const track = getPassingTrack(result.track_id);
  const breakdowns = safeParseArray<CompetencyBreakdown>(result.breakdown_json);
  const items = safeParseArray<ImmutableResultItem>(result.items_snapshot_json);
  const isTryout = result.mode === 'tryout';
  let catScores: Record<string, number> = {};
  try {
    catScores = JSON.parse(result.category_scores_json) as Record<string, number>;
  } catch {
    catScores = {};
  }

  const totalMax = isTryout
    ? 500
    : items.reduce((s, it) => s + (Number(it.max_score) || 5), 0);

  doc.setFillColor(15, 76, 92);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.text('LAPORAN HASIL TRYOUT SKB PRAKOM 2026', 14, 13);
  doc.setFontSize(9.5);
  doc.text(`${result.title}  |  Target: ${track.label}  |  Regulasi v${result.regulation_version}`, 14, 21);

  doc.setTextColor(24, 34, 38);
  doc.setFontSize(10.5);
  doc.text(`Tanggal: ${new Date(result.completed_at).toLocaleString('id-ID')}`, 14, 38);
  doc.text(`Durasi pengerjaan: ${formatDurationLabel(result.duration_used_seconds)}`, 14, 44);
  doc.text(
    isTryout
      ? `Status Target: ${result.passed_overall ? 'MEMENUHI TARGET' : 'BELUM MEMENUHI TARGET'}`
      : 'Status: Latihan / Remedial',
    14,
    50
  );

  doc.setFillColor(247, 246, 242);
  doc.roundedRect(14, 56, 182, 24, 2, 2, 'F');
  doc.setFontSize(9.5);
  doc.text('Total Skor', 22, 65);
  doc.text('Akurasi', 70, 65);
  doc.text('Benar', 106, 65);
  doc.text('Salah', 138, 65);
  doc.text('Kosong', 170, 65);

  doc.setFontSize(14);
  doc.setTextColor(15, 76, 92);
  doc.text(`${result.total_score}/${totalMax}`, 22, 74);
  doc.text(`${result.accuracy_pct}%`, 70, 74);
  doc.text(`${result.correct_count}`, 106, 74);
  doc.text(`${result.wrong_count}`, 138, 74);
  doc.text(`${result.unanswered_count}`, 170, 74);

  doc.setTextColor(24, 34, 38);
  doc.setFontSize(11);
  doc.text('Skor per Domain Kompetensi', 14, 92);
  let y = 99;
  doc.setFontSize(9);
  for (const cat of CATEGORY_LIST) {
    doc.text(`${cat}: ${catScores[cat] ?? 0}`, 16, y);
    y += 5.5;
  }

  y += 5;
  doc.setFontSize(11);
  doc.text('Analisis per Subkompetensi', 14, y);
  y += 8;
  doc.setFontSize(9);
  doc.setFillColor(238, 246, 247);
  doc.rect(14, y - 5, 182, 7, 'F');
  doc.text('Domain', 16, y);
  doc.text('Subkompetensi', 42, y);
  doc.text('Skor', 132, y);
  doc.text('Akurasi', 158, y);
  doc.text('Jawab', 180, y);
  y += 8;

  for (const b of breakdowns) {
    if (y > 275) {
      doc.addPage();
      y = 20;
    }
    doc.text(CATEGORY_SHORT[b.category] ?? b.category, 16, y);
    doc.text(b.competency.slice(0, 44), 42, y);
    doc.text(`${b.score}/${b.maxScore}`, 132, y);
    doc.text(`${b.accuracy}%`, 158, y);
    doc.text(`${b.answered}/${b.total}`, 180, y);
    y += 6.5;
  }

  const fileName = `hasil-${result.package_id}-${Date.now()}.pdf`;
  if (Capacitor.isNativePlatform()) {
    const base64 = doc.output('datauristring').split(',')[1];
    const saved = await Filesystem.writeFile({
      path: fileName,
      data: base64,
      directory: Directory.Cache,
    });
    try {
      await Share.share({
        title: `Laporan ${result.title}`,
        url: saved.uri,
      });
    } catch {
      // saved safely in cache
    }
    return `Cache/${fileName}`;
  }
  doc.save(fileName);
  return fileName;
}

export async function exportHistoryPdf(results: ExamResult[]): Promise<string> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.setFillColor(15, 76, 92);
  doc.rect(0, 0, 210, 24, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text('RIWAYAT TRYOUT SKB PRAKOM 2026', 14, 15);

  doc.setTextColor(24, 34, 38);
  doc.setFontSize(9.5);
  let y = 36;
  doc.text('Paket', 14, y);
  doc.text('Tanggal', 82, y);
  doc.text('Skor', 116, y);
  doc.text('Akurasi', 138, y);
  doc.text('B/S/K', 158, y);
  doc.text('Status', 178, y);
  y += 3;
  doc.line(14, y, 196, y);
  y += 6;

  for (const r of results) {
    if (y > 278) {
      doc.addPage();
      y = 20;
    }
    doc.text(r.title.slice(0, 32), 14, y);
    doc.text(new Date(r.completed_at).toLocaleDateString('id-ID'), 82, y);
    doc.text(String(r.total_score), 116, y);
    doc.text(`${r.accuracy_pct}%`, 138, y);
    doc.text(`${r.correct_count}/${r.wrong_count}/${r.unanswered_count}`, 158, y);
    doc.text(
      r.mode !== 'tryout' ? 'Latihan' : r.passed_overall ? 'Target OK' : 'Perlu Up',
      178,
      y
    );
    y += 7;
  }

  const fileName = `riwayat-skb-prakom-2026-${Date.now()}.pdf`;
  if (Capacitor.isNativePlatform()) {
    const base64 = doc.output('datauristring').split(',')[1];
    const saved = await Filesystem.writeFile({
      path: fileName,
      data: base64,
      directory: Directory.Cache,
    });
    try {
      await Share.share({ title: 'Riwayat SKB Prakom 2026', url: saved.uri });
    } catch {
      // saved safely in cache
    }
    return `Cache/${fileName}`;
  }
  doc.save(fileName);
  return fileName;
}
