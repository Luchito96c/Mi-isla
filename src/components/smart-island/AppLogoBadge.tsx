import type { IslandNotification } from '../../types/smartIsland';
import { FeatureIcon } from './FeatureIcon';

interface AppLogoBadgeProps {
  demoId?: string;
  icon?: IslandNotification['icon'];
  accentColor?: string;
  size?: number;
  className?: string;
}

/**
 * Logos oficiales nítidos en SVG vectorial (sin pixelación, colores exactos de marca).
 * WhatsApp, Spotify, Instagram, YouTube, Gmail, TikTok, Maps, Llamada y Sistema.
 */
export function AppLogoBadge({
  demoId = '',
  icon = 'message',
  accentColor = '#F2D492',
  size = 24,
  className = '',
}: AppLogoBadgeProps) {
  // WhatsApp: círculo/globo verde oficial #25D366 con teléfono blanco
  if (demoId === 'demo-whatsapp') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={`shrink-0 ${className}`}
        role="img"
        aria-label="WhatsApp"
      >
        <circle cx="24" cy="24" r="24" fill="#25D366" />
        <path
          d="M24 10.5C16.56 10.5 10.5 16.46 10.5 23.82C10.5 26.38 11.24 28.86 12.64 31L10.8 37.5L17.56 35.72C19.56 36.82 21.78 37.38 24 37.38C31.44 37.38 37.5 31.42 37.5 24.06C37.5 16.7 31.44 10.5 24 10.5Z"
          fill="#25D366"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M19.8 18.2C19.45 17.4 19.08 17.38 18.74 17.36C18.46 17.35 18.14 17.35 17.82 17.35C17.5 17.35 16.98 17.47 16.54 17.95C16.1 18.43 14.88 19.58 14.88 21.92C14.88 24.26 16.58 26.52 16.82 26.84C17.06 27.16 20.1 32.02 24.92 33.9C28.92 35.46 29.74 35.14 30.6 35.06C31.46 34.98 33.38 33.92 33.76 32.84C34.14 31.76 34.14 30.84 34.02 30.64C33.9 30.44 33.58 30.32 33.1 30.08C32.62 29.84 30.26 28.68 29.82 28.52C29.38 28.36 29.06 28.28 28.74 28.76C28.42 29.24 27.5 30.32 27.22 30.64C26.94 30.96 26.66 31 26.18 30.76C25.7 30.52 24.16 30.02 22.34 28.4C20.92 27.14 19.96 25.58 19.68 25.1C19.4 24.62 19.65 24.36 19.89 24.12C20.1 23.91 20.37 23.56 20.61 23.28C20.85 23 20.93 22.8 21.09 22.48C21.25 22.16 21.17 21.88 21.05 21.64C20.93 21.4 20.02 19.06 19.8 18.2Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // YouTube Music: círculo rojo oficial #FF0000 con anillo blanco y play blanco
  if (demoId === 'demo-ytmusic') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={`shrink-0 ${className}`}
        role="img"
        aria-label="YouTube Music"
      >
        <circle cx="24" cy="24" r="24" fill="#FF0000" />
        <circle cx="24" cy="24" r="12.5" stroke="#FFFFFF" strokeWidth="2.4" />
        <path d="M20.6 18.2L30.8 24L20.6 29.8V18.2Z" fill="#FFFFFF" />
      </svg>
    );
  }

  // Spotify / Música: círculo verde oficial #1DB954 con 3 rayas negras curvas
  if (demoId === 'demo-music' || demoId === 'demo-spotify' || icon === 'music') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={`shrink-0 ${className}`}
        role="img"
        aria-label="Spotify"
      >
        <circle cx="24" cy="24" r="24" fill="#1DB954" />
        <path
          d="M12.5 18.2C20.1 15.9 28.7 16.4 35.7 20.2"
          stroke="#0A0A0A"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M14.3 25C20.6 23.2 27.7 23.6 33.4 26.8"
          stroke="#0A0A0A"
          strokeWidth="3.3"
          strokeLinecap="round"
        />
        <path
          d="M16 31.3C21 30 26.5 30.3 30.9 32.8"
          stroke="#0A0A0A"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Instagram: degradado oficial multicolor con cámara blanca
  if (demoId === 'demo-instagram') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={`shrink-0 ${className}`}
        role="img"
        aria-label="Instagram"
      >
        <defs>
          <radialGradient id="igGrad" cx="30%" cy="107%" r="150%">
            <stop offset="0%" stopColor="#FDF497" />
            <stop offset="5%" stopColor="#FDF497" />
            <stop offset="45%" stopColor="#FD5949" />
            <stop offset="60%" stopColor="#D6249F" />
            <stop offset="90%" stopColor="#285AEB" />
          </radialGradient>
        </defs>
        <circle cx="24" cy="24" r="24" fill="url(#igGrad)" />
        <rect
          x="12.5"
          y="12.5"
          width="23"
          height="23"
          rx="6.8"
          stroke="#FFFFFF"
          strokeWidth="2.9"
        />
        <circle cx="24" cy="24" r="5.5" stroke="#FFFFFF" strokeWidth="2.9" />
        <circle cx="30.6" cy="17.4" r="1.75" fill="#FFFFFF" />
      </svg>
    );
  }

  // YouTube: botón rojo oficial #FF0000 con play blanco
  if (demoId === 'demo-youtube') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={`shrink-0 ${className}`}
        role="img"
        aria-label="YouTube"
      >
        <circle cx="24" cy="24" r="24" fill="#FFFFFF" />
        <rect x="8" y="13.5" width="32" height="21" rx="6.2" fill="#FF0000" />
        <path d="M21 19.2L30 24L21 28.8V19.2Z" fill="#FFFFFF" />
      </svg>
    );
  }

  // Gmail: M oficial multicolor sobre fondo blanco
  if (demoId === 'demo-gmail') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={`shrink-0 ${className}`}
        role="img"
        aria-label="Gmail"
      >
        <circle cx="24" cy="24" r="24" fill="#FFFFFF" />
        <path d="M11 17.5V31.5C11 32.88 12.12 34 13.5 34H17V22.5L11 17.5Z" fill="#4285F4" />
        <path d="M37 17.5V31.5C37 32.88 35.88 34 34.5 34H31V22.5L37 17.5Z" fill="#34A853" />
        <path d="M31 22.5L37 17.5V16C37 13.8 34.5 12.5 32.7 13.8L24 20.4L31 22.5Z" fill="#FBBC04" />
        <path d="M17 22.5L11 17.5V16C11 13.8 13.5 12.5 15.3 13.8L24 20.4L17 22.5Z" fill="#C5221F" />
        <path d="M17 22.5L24 27.8L31 22.5V15.2L24 20.4L17 15.2V22.5Z" fill="#EA4335" />
      </svg>
    );
  }

  // TikTok: círculo negro con nota musical cian/magenta/blanca
  if (demoId === 'demo-tiktok') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={`shrink-0 ${className}`}
        role="img"
        aria-label="TikTok"
      >
        <circle cx="24" cy="24" r="24" fill="#0A0A0A" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
        {/* Desfase cian */}
        <path
          d="M25.6 11V28.2C25.6 31.1 23.2 33.4 20.3 33.4C17.4 33.4 15.1 31.1 15.1 28.2C15.1 25.3 17.4 23 20.3 23C20.9 23 21.5 23.1 22 23.3V18.8C21.4 18.7 20.9 18.7 20.3 18.7C15 18.7 10.8 22.9 10.8 28.2C10.8 33.5 15 37.7 20.3 37.7C25.6 37.7 29.8 33.5 29.8 28.2V19.6C31.7 21 34 21.8 36.5 21.9V17.6C32.9 17.4 29.9 14.6 29.8 11H25.6Z"
          fill="#25F4EE"
          transform="translate(-1.3, -1)"
        />
        {/* Desfase magenta */}
        <path
          d="M25.6 11V28.2C25.6 31.1 23.2 33.4 20.3 33.4C17.4 33.4 15.1 31.1 15.1 28.2C15.1 25.3 17.4 23 20.3 23C20.9 23 21.5 23.1 22 23.3V18.8C21.4 18.7 20.9 18.7 20.3 18.7C15 18.7 10.8 22.9 10.8 28.2C10.8 33.5 15 37.7 20.3 37.7C25.6 37.7 29.8 33.5 29.8 28.2V19.6C31.7 21 34 21.8 36.5 21.9V17.6C32.9 17.4 29.9 14.6 29.8 11H25.6Z"
          fill="#FE2C55"
          transform="translate(1.2, 1)"
        />
        {/* Nota blanca principal */}
        <path
          d="M25.6 11V28.2C25.6 31.1 23.2 33.4 20.3 33.4C17.4 33.4 15.1 31.1 15.1 28.2C15.1 25.3 17.4 23 20.3 23C20.9 23 21.5 23.1 22 23.3V18.8C21.4 18.7 20.9 18.7 20.3 18.7C15 18.7 10.8 22.9 10.8 28.2C10.8 33.5 15 37.7 20.3 37.7C25.6 37.7 29.8 33.5 29.8 28.2V19.6C31.7 21 34 21.8 36.5 21.9V17.6C32.9 17.4 29.9 14.6 29.8 11H25.6Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // Google Maps / Navegación
  if (demoId === 'demo-nav') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={`shrink-0 ${className}`}
        role="img"
        aria-label="Maps"
      >
        <circle cx="24" cy="24" r="24" fill="#FFFFFF" />
        <path
          d="M24 10C17.9 10 13 14.9 13 21C13 28.9 24 38.5 24 38.5C24 38.5 35 28.9 35 21C35 14.9 30.1 10 24 10Z"
          fill="#EA4335"
        />
        <path d="M24 10C17.9 10 13 14.9 13 21C13 23.4 13.8 25.7 15.1 27.7L24 19V10Z" fill="#4285F4" />
        <path d="M24 19L15.1 27.7C17.4 31.2 21.2 35.1 24 38.5V19Z" fill="#34A853" />
        <path d="M32.9 27.7C34.2 25.7 35 23.4 35 21L24 19L32.9 27.7Z" fill="#FBBC04" />
        <circle cx="24" cy="20.5" r="4.8" fill="#FFFFFF" />
      </svg>
    );
  }

  // Llamada: icono verde oficial de teléfono
  if (demoId === 'demo-call' || demoId === 'demo-call-active' || icon === 'phone' || icon === 'phone-call') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={`shrink-0 ${className}`}
        role="img"
        aria-label="Teléfono"
      >
        <circle cx="24" cy="24" r="24" fill="#34C759" />
        <path
          d="M17.7 13.2C17 12.2 15.9 12 15 12.3L12.6 13.4C11.7 13.8 11.2 14.8 11.3 15.9C11.9 21.3 14.4 26.8 18.7 31.1C23 35.4 28.5 37.9 33.9 38.5C35 38.6 36 38.1 36.4 37.2L37.5 34.8C37.8 33.9 37.6 32.8 36.6 32.1L32.5 29.2C31.7 28.6 30.6 28.8 29.9 29.5L28.4 31C28 31.4 27.4 31.5 26.9 31.2C24.7 30 22.8 28.6 21 26.8C19.2 25 17.8 23.1 16.6 20.9C16.3 20.4 16.4 19.8 16.8 19.4L18.3 17.9C19 17.2 19.2 16.1 18.6 15.3L17.7 13.2Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // Fallback para eventos de sistema (batería, Wi-Fi, VPN, descarga, grabación, temporizador)
  return (
    <span
      className={`rounded-full flex items-center justify-center shrink-0 ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: accentColor,
        color: '#141210',
      }}
    >
      <FeatureIcon name={icon} className="w-[58%] h-[58%]" />
    </span>
  );
}
