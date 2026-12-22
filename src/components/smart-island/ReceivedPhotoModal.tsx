import { CheckCircle2, Download, X } from 'lucide-react';
import contactJuan from '../../assets/images/contact_juan_1797907736013.jpg';
import sharedPhotoCajamarca from '../../assets/images/shared_photo_cajamarca_1797907735180.jpg';

interface ReceivedPhotoModalProps {
  onClose: () => void;
}

export function ReceivedPhotoModal({ onClose }: ReceivedPhotoModalProps) {
  return (
    <div
      className="fixed inset-0 z-[9998] flex flex-col bg-black/92 backdrop-blur-xl si-fade-in"
      onClick={onClose}
    >
      {/* Cabecera */}
      <div
        className="flex items-center justify-between px-4 pt-12 pb-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={contactJuan}
            alt="Juan"
            className="w-8 h-8 rounded-full object-cover border border-white/20 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-[13.5px] font-bold text-white leading-tight truncate">
              Foto de Juan
            </div>
            <div className="flex items-center gap-1 text-[11px] font-medium text-[#7BE0A0] leading-tight">
              <CheckCircle2 className="w-3 h-3 shrink-0" />
              <span>Guardada · 4.2 MB</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar foto"
          className="w-9 h-9 rounded-full bg-white/12 hover:bg-white/22 text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Imagen recibida en grande */}
      <div
        className="flex-1 flex flex-col items-center justify-center px-4 pb-8 gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full rounded-[22px] overflow-hidden border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.8)]">
          <img
            src={sharedPhotoCajamarca}
            alt="IMG_CAJAMARCA.jpg enviada por Juan"
            className="w-full max-h-[460px] object-cover"
          />
        </div>

        <div className="w-full flex items-center justify-between gap-3 px-1">
          <div className="min-w-0">
            <div className="text-[12.5px] font-semibold text-white truncate">
              IMG_CAJAMARCA.jpg
            </div>
            <div className="text-[11px] text-[#C9C2B5]">
              Recibido por Nearby Share
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-full bg-[#38B86B] hover:bg-[#44CC7A] text-[#0A1F11] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Listo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
