import { Delete, CornerDownLeft } from 'lucide-react';

interface WhatsAppKeyboardProps {
  onKey: (char: string) => void;
  onBackspace: () => void;
  onSend: () => void;
  canSend: boolean;
}

const ROW_1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
const ROW_2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ñ'];
const ROW_3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm'];

export function WhatsAppKeyboard({
  onKey,
  onBackspace,
  onSend,
  canSend,
}: WhatsAppKeyboardProps) {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed bottom-0 inset-x-0 z-[9996] px-1.5 pt-2.5 pb-4 pointer-events-auto si-sheet-in select-none"
      style={{
        background: 'rgba(20, 20, 22, 0.96)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderTop: '0.5px solid rgba(255, 255, 255, 0.14)',
        boxShadow: '0 -12px 32px rgba(0, 0, 0, 0.55)',
      }}
      aria-label="Teclado de respuesta"
    >
      <div className="space-y-1.5 max-w-[378px] mx-auto">
        {/* Fila 1 */}
        <div className="grid grid-cols-10 gap-[5px]">
          {ROW_1.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => onKey(k)}
              className="h-[38px] rounded-[8px] bg-[#36363A] active:bg-[#525258] text-white text-[15px] font-medium flex items-center justify-center cursor-pointer transition-colors"
            >
              {k}
            </button>
          ))}
        </div>

        {/* Fila 2 */}
        <div className="grid grid-cols-10 gap-[5px]">
          {ROW_2.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => onKey(k)}
              className="h-[38px] rounded-[8px] bg-[#36363A] active:bg-[#525258] text-white text-[15px] font-medium flex items-center justify-center cursor-pointer transition-colors"
            >
              {k}
            </button>
          ))}
        </div>

        {/* Fila 3 */}
        <div className="flex items-center gap-[5px] px-1">
          <div className="flex-1 grid grid-cols-7 gap-[5px]">
            {ROW_3.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => onKey(k)}
                className="h-[38px] rounded-[8px] bg-[#36363A] active:bg-[#525258] text-white text-[15px] font-medium flex items-center justify-center cursor-pointer transition-colors"
              >
                {k}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onBackspace}
            aria-label="Borrar"
            className="w-[46px] h-[38px] rounded-[8px] bg-[#262629] active:bg-[#46464B] text-white/90 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <Delete className="w-4 h-4" />
          </button>
        </div>

        {/* Fila 4: Espacio + Enviar */}
        <div className="flex items-center gap-[6px] pt-0.5">
          <button
            type="button"
            onClick={() => onKey(' ')}
            className="flex-1 h-[38px] rounded-[8px] bg-[#36363A] active:bg-[#525258] text-white/75 text-[12px] font-medium flex items-center justify-center cursor-pointer transition-colors"
          >
            Espacio
          </button>
          <button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            aria-label="Enviar respuesta"
            className={`h-[38px] px-4 rounded-[8px] flex items-center justify-center gap-1.5 text-[12.5px] font-bold shrink-0 transition-all ${
              canSend
                ? 'bg-[#25D366] text-[#0B1E12] cursor-pointer active:scale-95'
                : 'bg-[#262629] text-white/35 cursor-not-allowed'
            }`}
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
            <span>Enviar</span>
          </button>
        </div>
      </div>
    </div>
  );
}
