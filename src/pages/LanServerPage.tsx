import React, { useEffect, useState } from 'react';
import { Copy, Check, Monitor, Power, Wifi } from 'lucide-react';
import {
  getLanServerStatus,
  isLanServerSupported,
  LanServerStatus,
  startLanServer,
  stopLanServer,
} from '../services/lanServer';

export const LanServerPage: React.FC = () => {
  const supported = isLanServerSupported();
  const [status, setStatus] = useState<LanServerStatus>({
    running: false,
    port: 8080,
    urls: [],
    primaryUrl: null,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!supported) return;
    void getLanServerStatus().then(setStatus).catch(() => undefined);
  }, [supported]);

  useEffect(() => {
    if (!supported || !status.running) return;
    const id = setInterval(() => {
      void getLanServerStatus().then(setStatus).catch(() => undefined);
    }, 3000);
    return () => clearInterval(id);
  }, [supported, status.running]);

  const handleToggle = async () => {
    setBusy(true);
    setError(null);
    try {
      const next = status.running ? await stopLanServer() : await startLanServer(8080);
      setStatus(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 1800);
    } catch {
      setError(`Gagal menyalin otomatis. Ketik manual di browser: ${url}`);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-md-on-surface leading-tight">
          Buka di Browser Laptop (LAN)
        </h1>
        <p className="mt-1 text-sm text-md-on-surface-variant">
          Nyalakan server lokal di HP lalu buka alamatnya di browser laptop pada jaringan Wi-Fi atau hotspot yang sama untuk langsung ujian mode CBT.
        </p>
      </div>

      {!supported && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Fitur server LAN hanya berjalan di aplikasi Android (APK).
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-md-outline-variant/70 bg-md-surface-container-lowest p-5 shadow-soft space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                status.running
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-md-surface-container text-md-on-surface-variant'
              }`}
            >
              <Monitor className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-semibold text-md-on-surface">
                Status: {status.running ? 'Aktif' : 'Nonaktif'}
              </div>
              <div className="text-xs text-md-on-surface-variant">
                {status.running
                  ? `Menunggu koneksi di port ${status.port}`
                  : 'Ketuk tombol di bawah untuk memulai server'}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!supported || busy}
            onClick={() => void handleToggle()}
            className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors disabled:opacity-50 ${
              status.running
                ? 'bg-rose-600 text-white'
                : 'bg-md-primary text-md-on-primary'
            }`}
          >
            <Power className="h-4 w-4" />
            {busy ? 'Proses...' : status.running ? 'Stop Server' : 'Start Server'}
          </button>
        </div>

        {status.running && (
          <div className="space-y-2.5 border-t border-md-outline-variant/60 pt-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-md-on-surface">
              <Wifi className="h-3.5 w-3.5 text-md-primary" />
              Buka salah satu alamat ini di browser laptop:
            </div>
            {status.urls.length === 0 ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                IP lokal belum terdeteksi. Pastikan HP dan laptop terhubung ke Wi-Fi yang sama (atau aktifkan Hotspot HP lalu sambungkan laptop ke hotspot tersebut), lalu stop dan start ulang server.
              </div>
            ) : (
              <div className="space-y-2">
                {status.urls.map((url) => (
                  <div
                    key={url}
                    className="flex items-center justify-between gap-2 rounded-xl border border-md-outline-variant bg-md-surface-container-low px-3.5 py-2.5"
                  >
                    <code className="text-sm font-semibold text-md-primary break-all">{url}</code>
                    <button
                      type="button"
                      onClick={() => void handleCopy(url)}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-md-outline-variant bg-md-surface-container-lowest px-3 text-xs font-medium text-md-on-surface"
                    >
                      {copiedUrl === url ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Disalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Salin
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-md-outline-variant/70 bg-md-surface-container-lowest p-4 text-xs text-md-on-surface-variant space-y-1.5 leading-relaxed">
        <div className="font-semibold text-md-on-surface">Cara pakai singkat:</div>
        <div>1. Sambungkan HP &amp; laptop ke Wi-Fi yang sama (atau nyalakan Hotspot HP).</div>
        <div>2. Tekan <strong>Start Server</strong> dan biarkan aplikasi terbuka di HP.</div>
        <div>3. Buka alamat <code>http://...</code> di browser laptop — langsung tampil mode CBT dengan timer, grid soal, shortcut <code>A–E</code>, <code>←/→</code>, <code>R</code> (ragu-ragu), dan filter pembahasan Benar/Salah/Kosong.</div>
        <div>4. Server berhenti otomatis saat aplikasi ditutup atau tombol <strong>Stop Server</strong> ditekan.</div>
        <div className="pt-1 text-[11px]">
          Catatan: hasil pengerjaan di browser laptop bersifat sesi langsung (tidak mengubah database riwayat SQLite di HP).
        </div>
      </div>
    </div>
  );
};
