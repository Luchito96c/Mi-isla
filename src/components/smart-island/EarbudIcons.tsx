interface EarbudIconProps {
  className?: string;
}

/** Audífono izquierdo inalámbrico realista (tipo Pro con almohadilla y tallo) */
export function LeftEarbudIcon({ className = 'w-8 h-9' }: EarbudIconProps) {
  return (
    <svg
      viewBox="0 0 36 42"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="siEarbudBodyL" x1="6" y1="4" x2="28" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E4E7EC" />
          <stop offset="100%" stopColor="#B8C0CC" />
        </linearGradient>
        <linearGradient id="siEarbudTipL" x1="3" y1="10" x2="12" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5F7FA" />
          <stop offset="100%" stopColor="#CBD2DC" />
        </linearGradient>
      </defs>
      {/* Tallo */}
      <path
        d="M17 18.5H23.2V35.2C23.2 37.3 21.5 39 19.4 39C17.3 39 15.6 37.3 15.6 35.2L17 18.5Z"
        fill="url(#siEarbudBodyL)"
      />
      {/* Banda metálica inferior del tallo */}
      <rect x="16" y="36.2" width="6.8" height="2" rx="1" fill="#8C95A4" />
      {/* Cabeza del audífono */}
      <path
        d="M9.5 14C9.5 8.5 13.8 5 19.2 5C23.7 5 27.3 8.1 27.3 12.8C27.3 17.5 23.6 21 19 21H15.5C12 21 9.5 18 9.5 14Z"
        fill="url(#siEarbudBodyL)"
      />
      {/* Almohadilla izquierda */}
      <ellipse cx="7.4" cy="14.2" rx="3.4" ry="4.6" fill="url(#siEarbudTipL)" stroke="#98A2B3" strokeWidth="0.8" />
      {/* Rejilla acústica oscura */}
      <ellipse cx="19.6" cy="11.2" rx="3.4" ry="2" fill="#1E242E" />
      {/* Sensor óptico */}
      <circle cx="19.5" cy="24.5" r="1.2" fill="#2A313D" />
    </svg>
  );
}

/** Audífono derecho inalámbrico realista (espejo exacto del izquierdo) */
export function RightEarbudIcon({ className = 'w-8 h-9' }: EarbudIconProps) {
  return (
    <svg
      viewBox="0 0 36 42"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g transform="translate(36 0) scale(-1 1)">
        <defs>
          <linearGradient id="siEarbudBodyR" x1="6" y1="4" x2="28" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#E4E7EC" />
            <stop offset="100%" stopColor="#B8C0CC" />
          </linearGradient>
          <linearGradient id="siEarbudTipR" x1="3" y1="10" x2="12" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5F7FA" />
            <stop offset="100%" stopColor="#CBD2DC" />
          </linearGradient>
        </defs>
        <path
          d="M17 18.5H23.2V35.2C23.2 37.3 21.5 39 19.4 39C17.3 39 15.6 37.3 15.6 35.2L17 18.5Z"
          fill="url(#siEarbudBodyR)"
        />
        <rect x="16" y="36.2" width="6.8" height="2" rx="1" fill="#8C95A4" />
        <path
          d="M9.5 14C9.5 8.5 13.8 5 19.2 5C23.7 5 27.3 8.1 27.3 12.8C27.3 17.5 23.6 21 19 21H15.5C12 21 9.5 18 9.5 14Z"
          fill="url(#siEarbudBodyR)"
        />
        <ellipse cx="7.4" cy="14.2" rx="3.4" ry="4.6" fill="url(#siEarbudTipR)" stroke="#98A2B3" strokeWidth="0.8" />
        <ellipse cx="19.6" cy="11.2" rx="3.4" ry="2" fill="#1E242E" />
        <circle cx="19.5" cy="24.5" r="1.2" fill="#2A313D" />
      </g>
    </svg>
  );
}

/** Estuche / caja de carga realista de audífonos inalámbricos */
export function ChargingCaseIcon({ className = 'w-9 h-9' }: EarbudIconProps) {
  return (
    <svg
      viewBox="0 0 44 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="siCaseBody" x1="8" y1="6" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#E2E6EC" />
          <stop offset="100%" stopColor="#B6BEC9" />
        </linearGradient>
      </defs>
      {/* Tapa superior abierta / contorno del estuche */}
      <rect
        x="4"
        y="8"
        width="36"
        height="25"
        rx="10.5"
        fill="url(#siCaseBody)"
      />
      {/* Línea divisoria de la tapa */}
      <path d="M4.5 18H39.5" stroke="#AEB6C2" strokeWidth="1.2" />
      {/* Muesca frontal para abrir */}
      <rect x="16.5" y="16.8" width="11" height="2.4" rx="1.2" fill="#9098A6" />
      {/* Luz LED verde de carga */}
      <circle cx="22" cy="24.8" r="1.6" fill="#34D399" />
      {/* Brillo superior sutil */}
      <path d="M12 11.2H32" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** Mini icono nítido de audífono para la cápsula compacta */
export function CompactEarbudIcon({ className = 'w-[18px] h-[18px]', muted = false }: EarbudIconProps & { muted?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g opacity={muted ? 0.55 : 1}>
        {/* Audífono izquierdo mini */}
        <path
          d="M5.5 7.5C5.5 5 7.4 3.5 9.8 3.5C11.6 3.5 13 4.8 13 6.8C13 8.8 11.6 10.2 9.8 10.2H9.2V19C9.2 20 8.4 20.8 7.5 20.8C6.6 20.8 5.9 20 5.9 19V10C5.6 9.3 5.5 8.5 5.5 7.5Z"
          fill="#FFFFFF"
        />
        {/* Audífono derecho mini */}
        <path
          d="M18.5 7.5C18.5 5 16.6 3.5 14.2 3.5C13.6 3.5 13.1 3.6 12.6 3.8C13.5 4.6 14 5.7 14 7C14 8.3 13.5 9.4 12.7 10.1C13.1 10.2 13.6 10.2 14.2 10.2H14.8V19C14.8 20 15.6 20.8 16.5 20.8C17.4 20.8 18.1 20 18.1 19V10C18.4 9.3 18.5 8.5 18.5 7.5Z"
          fill="#D4DAE3"
        />
        {muted && (
          <path d="M3 20L21 4" stroke="#FF6B6B" strokeWidth="2.2" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
}
