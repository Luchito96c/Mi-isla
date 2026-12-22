interface AnimatedFlashlightIconProps {
  on: boolean;
  flashKey: number;
  className?: string;
}

/** Linterna animada: rayos amarillos suaves parpadeando cuando está ON, gris cuando OFF y flash al dar click */
export function AnimatedFlashlightIcon({
  on,
  flashKey,
  className = 'w-12 h-12',
}: AnimatedFlashlightIconProps) {
  return (
    <div className="relative flex items-center justify-center">
      {on && (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full blur-md si-torch-ray-pulse"
          style={{ backgroundColor: 'rgba(255, 224, 102, 0.45)' }}
        />
      )}
      {on && flashKey > 0 && (
        <span
          key={`burst-${flashKey}`}
          aria-hidden="true"
          className="absolute inset-0 rounded-full si-torch-flash-burst"
          style={{
            background:
              'radial-gradient(circle, rgba(255,250,210,0.95) 0%, rgba(255,212,71,0.5) 55%, transparent 75%)',
          }}
        />
      )}
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`relative ${className}`}>
        {/* Rayos de luz amarillos cuando está encendida */}
        {on && (
          <g className="si-torch-ray-pulse" stroke="#FFE066" strokeWidth="2.4" strokeLinecap="round">
            <line x1="24" y1="3.5" x2="24" y2="9.5" />
            <line x1="13" y1="7.5" x2="17" y2="12" />
            <line x1="35" y1="7.5" x2="31" y2="12" />
            <line x1="8" y1="15.5" x2="13.5" y2="17" />
            <line x1="40" y1="15.5" x2="34.5" y2="17" />
          </g>
        )}
        {/* Cabezal / reflector */}
        <path
          d="M15.5 14H32.5L29.5 23.5H18.5L15.5 14Z"
          fill={on ? '#FFE88A' : '#6B7280'}
          stroke={on ? '#FFF6C2' : '#4B5563'}
          strokeWidth="1.2"
          className="transition-all duration-300"
        />
        {/* Cuerpo metálico */}
        <rect
          x="18.5"
          y="23.5"
          width="11"
          height="19"
          rx="4.2"
          fill={on ? '#F5D06A' : '#4B5563'}
          className="transition-all duration-300"
        />
        {/* Botón de encendido en el cuerpo */}
        <rect
          x="22"
          y="28.5"
          width="4"
          height="7"
          rx="2"
          fill={on ? '#1C1812' : '#9CA3AF'}
          className="transition-all duration-300"
        />
        {/* Lente superior */}
        <ellipse
          cx="24"
          cy="14"
          rx="8.5"
          ry="2.2"
          fill={on ? '#FFFDF0' : '#9CA3AF'}
          className="transition-all duration-300"
        />
      </svg>
    </div>
  );
}

export type WeatherCondition = 'sun' | 'cloud' | 'rain';

interface AnimatedWeatherIconProps {
  condition: WeatherCondition;
  className?: string;
}

/** Clima animado: sol girando con rayos que suben/bajan, nube flotando, lluvia cayendo en bucle */
export function AnimatedWeatherIcon({
  condition,
  className = 'w-12 h-12',
}: AnimatedWeatherIconProps) {
  if (condition === 'sun') {
    return (
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
        <g className="si-sun-ray-bob">
          <g className="si-sun-spin" stroke="#FFD447" strokeWidth="2.8" strokeLinecap="round">
            <line x1="24" y1="4" x2="24" y2="9.5" />
            <line x1="24" y1="38.5" x2="24" y2="44" />
            <line x1="4" y1="24" x2="9.5" y2="24" />
            <line x1="38.5" y1="24" x2="44" y2="24" />
            <line x1="9.8" y1="9.8" x2="13.8" y2="13.8" />
            <line x1="34.2" y1="34.2" x2="38.2" y2="38.2" />
            <line x1="38.2" y1="9.8" x2="34.2" y2="13.8" />
            <line x1="13.8" y1="34.2" x2="9.8" y2="38.2" />
          </g>
        </g>
        <circle cx="24" cy="24" r="10.2" fill="#FFD447" />
        <circle cx="21" cy="20.8" r="3.4" fill="#FFF3B8" fillOpacity="0.55" />
      </svg>
    );
  }

  if (condition === 'cloud') {
    return (
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
        <g className="si-cloud-drift">
          <path
            d="M15 33H33.5C37.6 33 41 29.8 41 25.8C41 22 38.1 18.9 34.4 18.6C33.3 13.7 28.9 10 23.6 10C17.6 10 12.7 14.7 12.5 20.6C9.4 21.4 7 24.2 7 27.6C7 30.6 9.5 33 15 33Z"
            fill="#E5EBF5"
          />
          <path
            d="M15 33H33.5C37.6 33 41 29.8 41 25.8"
            stroke="#FFFFFF"
            strokeOpacity="0.7"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <g className="si-cloud-drift">
        <path
          d="M15 28H33.5C37.4 28 40.5 25 40.5 21.2C40.5 17.6 37.8 14.7 34.3 14.4C33.2 9.8 29 6.5 23.9 6.5C18.2 6.5 13.6 11 13.4 16.5C10.5 17.2 8.2 19.9 8.2 23C8.2 25.8 10.6 28 15 28Z"
          fill="#CFE2FA"
        />
      </g>
      {/* Gotitas de lluvia cayendo en bucle */}
      <g stroke="#5BC0FF" strokeWidth="2.4" strokeLinecap="round">
        <line x1="16" y1="31" x2="14.5" y2="36" className="si-rain-drop" style={{ animationDelay: '0s' }} />
        <line x1="24" y1="31" x2="22.5" y2="36" className="si-rain-drop" style={{ animationDelay: '0.35s' }} />
        <line x1="32" y1="31" x2="30.5" y2="36" className="si-rain-drop" style={{ animationDelay: '0.68s' }} />
      </g>
    </svg>
  );
}

interface AnimatedHourglassIconProps {
  progress: number; // 0..1 remaining
  isUrgent: boolean;
  isFinished: boolean;
  paused: boolean;
  className?: string;
}

/** Reloj de arena con arena cayendo en vivo; rojo parpadeando en <=10s; rebote al terminar */
export function AnimatedHourglassIcon({
  progress,
  isUrgent,
  isFinished,
  paused,
  className = 'w-6 h-6',
}: AnimatedHourglassIconProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const strokeColor = isUrgent || isFinished ? '#FF5252' : '#FFFFFF';
  const sandColor = isUrgent || isFinished ? '#FF5252' : '#F2D492';
  const topSandY = 11.5 - clamped * 5.2;
  const bottomSandY = 20.5 - (1 - clamped) * 5.5;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`${className} ${
        isFinished ? 'si-timer-bounce' : isUrgent ? 'si-blink' : ''
      }`}
    >
      {/* Tapas superior e inferior */}
      <line x1="6" y1="3" x2="18" y2="3" stroke={strokeColor} strokeWidth="2.1" strokeLinecap="round" />
      <line x1="6" y1="21" x2="18" y2="21" stroke={strokeColor} strokeWidth="2.1" strokeLinecap="round" />
      {/* Contorno de vidrio */}
      <path
        d="M7.5 3.5V6.5C7.5 9.2 10.2 11.2 12 12C13.8 11.2 16.5 9.2 16.5 6.5V3.5M7.5 20.5V17.5C7.5 14.8 10.2 12.8 12 12C13.8 12.8 16.5 14.8 16.5 17.5V20.5"
        stroke={strokeColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Arena superior */}
      {!isFinished && clamped > 0.04 && (
        <path
          d={`M8.7 ${topSandY} H15.3 C15 9.2 13.4 10.6 12 11.2 C10.6 10.6 9 9.2 8.7 ${topSandY}Z`}
          fill={sandColor}
        />
      )}
      {/* Chorro de arena cayendo en vivo */}
      {!isFinished && !paused && clamped > 0.02 && (
        <line
          x1="12"
          y1="12"
          x2="12"
          y2="19.5"
          stroke={sandColor}
          strokeWidth="1.3"
          className="si-timer-sand-stream"
        />
      )}
      {/* Arena inferior acumulándose */}
      <path
        d={`M8.5 20.2 H15.5 C15.2 ${bottomSandY} 13.8 ${bottomSandY - 0.8} 12 ${bottomSandY - 0.8} C10.2 ${bottomSandY - 0.8} 8.8 ${bottomSandY} 8.5 20.2Z`}
        fill={sandColor}
      />
    </svg>
  );
}

interface AnimatedStopwatchIconProps {
  running: boolean;
  accentColor?: string;
  className?: string;
}

/** Cronómetro con aguja girando continuamente cuando corre; se congela en Pausa */
export function AnimatedStopwatchIcon({
  running,
  accentColor = '#F2D492',
  className = 'w-12 h-12',
}: AnimatedStopwatchIconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      {/* Botón superior */}
      <rect x="20" y="4" width="8" height="4" rx="1.6" fill="#E5E7EB" />
      <rect x="22.4" y="7.5" width="3.2" height="3.2" fill="#9CA3AF" />
      {/* Botón lateral */}
      <rect x="34.5" y="11" width="4" height="3" rx="1.2" transform="rotate(42 34.5 11)" fill="#9CA3AF" />
      {/* Carátula */}
      <circle cx="24" cy="26" r="15.5" fill="#181A1F" stroke="#FFFFFF" strokeWidth="2.4" />
      {/* Marcas de reloj */}
      <g stroke="rgba(255,255,255,0.45)" strokeWidth="1.6" strokeLinecap="round">
        <line x1="24" y1="13" x2="24" y2="15.5" />
        <line x1="24" y1="36.5" x2="24" y2="39" />
        <line x1="11" y1="26" x2="13.5" y2="26" />
        <line x1="34.5" y1="26" x2="37" y2="26" />
      </g>
      {/* Aguja girando continuamente */}
      <g
        className="si-stopwatch-hand"
        style={{ animationPlayState: running ? 'running' : 'paused' }}
      >
        <line
          x1="24"
          y1="26"
          x2="24"
          y2="14.2"
          stroke={accentColor}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
      <circle cx="24" cy="26" r="2.6" fill={accentColor} />
    </svg>
  );
}
