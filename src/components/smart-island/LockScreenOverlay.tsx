import { Fingerprint, Lock, ScanFace, XCircle } from 'lucide-react';

interface LockScreenOverlayProps {
  onUnlockSuccess: () => void;
  onUnlockFail: () => void;
  unlockState: 'idle' | 'success' | 'fail';
  accentColor: string;
}

export function LockScreenOverlay({
  onUnlockSuccess,
  onUnlockFail,
  unlockState,
  accentColor,
}: LockScreenOverlayProps) {
  return (
    <div
      className="fixed inset-0 z-[9980] flex flex-col items-center justify-between pt-[96px] pb-12 px-6 select-none si-fade-in"
      style={{
        background:
          'radial-gradient(ellipse 90% 50% at 50% 25%, rgba(92, 68, 42, 0.35) 0%, transparent 65%), linear-gradient(180deg, rgba(16, 13, 10, 0.96) 0%, rgba(10, 8, 6, 0.98) 100%)',
        backdropFilter: 'blur(26px)',
        WebkitBackdropFilter: 'blur(26px)',
      }}
      aria-label="Pantalla de bloqueo"
    >
      {/* Hora y estado de bloqueo */}
      <div className="flex flex-col items-center text-center">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center mb-4 transition-colors ${
            unlockState === 'fail'
              ? 'bg-[#EF4444]/25 text-[#FF6B6B]'
              : 'bg-white/10 text-white/85'
          }`}
        >
          <Lock className="w-5 h-5" />
        </div>

        <div className="text-[64px] font-bold tracking-tight text-white leading-none tabular-nums">
          7:08
        </div>
        <div className="text-[13.5px] font-medium text-[#C9C2B5] mt-2">
          Pantalla bloqueada
        </div>
      </div>

      {/* Controles biométricos: Huella / Cara o simular fallo */}
      <div className="w-full max-w-[290px] flex flex-col items-center gap-4">
        <div className="flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={onUnlockSuccess}
            className="w-[74px] h-[74px] rounded-full flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition-transform"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: `1px solid ${accentColor}70`,
              color: accentColor,
              boxShadow: `0 8px 24px rgba(0, 0, 0, 0.45)`,
            }}
            aria-label="Desbloquear con huella"
          >
            <Fingerprint className="w-8 h-8" />
          </button>

          <button
            type="button"
            onClick={onUnlockSuccess}
            className="w-[74px] h-[74px] rounded-full flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition-transform"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: `1px solid ${accentColor}70`,
              color: accentColor,
              boxShadow: `0 8px 24px rgba(0, 0, 0, 0.45)`,
            }}
            aria-label="Desbloquear con cara"
          >
            <ScanFace className="w-8 h-8" />
          </button>
        </div>

        <p className="text-[12px] text-[#C9C2B5] text-center">
          Toca Huella o Cara para desbloquear
        </p>

        <button
          type="button"
          onClick={onUnlockFail}
          className="h-[34px] px-4 rounded-full bg-[#EF4444]/18 hover:bg-[#EF4444]/28 border border-[#EF4444]/40 text-[12px] font-semibold text-[#FFB4B4] inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
        >
          <XCircle className="w-3.5 h-3.5" />
          <span>Probar fallo</span>
        </button>
      </div>
    </div>
  );
}
