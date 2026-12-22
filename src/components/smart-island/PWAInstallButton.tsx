import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  accentColor: string;
}

export function PWAInstallButton({ accentColor }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="w-full h-[44px] rounded-[16px] flex items-center justify-center gap-2 text-[13.5px] font-bold text-[#1C1812] cursor-pointer active:scale-[0.98] transition-transform shadow-md"
        style={{
          backgroundColor: accentColor,
          boxShadow: `0 6px 18px ${accentColor}33`,
        }}
      >
        <Download className="w-4 h-4" />
        <span>Instalar Mi Isla</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="si-card w-full px-4 py-3 flex items-center justify-center gap-2 text-[13px] font-semibold text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" style={{ color: accentColor }} />
          <span>Instalar Mi Isla en inicio</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[320px] rounded-[24px] p-5 space-y-3"
              style={{
                backgroundColor: '#26221B',
                border: '0.5px solid rgba(255, 255, 255, 0.24)',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)',
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[15.5px] font-bold text-white">
                  Instalar Mi Isla
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Cerrar"
                  className="w-8 h-8 rounded-full bg-white/10 text-[#C9C2B5] hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[12.5px] leading-relaxed text-[#C9C2B5]">
                1. Toca el botón <strong className="text-white">Compartir</strong> en la barra del navegador.
                <br />
                2. Selecciona <strong className="text-white">Agregar a pantalla de inicio</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full h-[38px] rounded-[14px] text-[13px] font-semibold text-[#1C1812] cursor-pointer"
                style={{ backgroundColor: accentColor }}
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
