import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BatteryCharging,
  Bell,
  Clock,
  Maximize2,
  MessageSquare,
  Minimize2,
  Music2,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Reply,
  RotateCcw,
  Send,
  SkipBack,
  SkipForward,
  Wifi,
  X,
} from 'lucide-react';
import {
  ACCENT_THEMES,
  DEVICE_PRESETS,
  GENERATED_ASSETS,
  type NotchConfig,
  type NotchEventMode,
} from '../types/notch';

interface DynamicNotchSimulatorProps {
  config: NotchConfig;
  mode: NotchEventMode;
  expanded: boolean;
  onModeChange: (mode: NotchEventMode) => void;
  onExpandedChange: (expanded: boolean) => void;
  onToggleFullscreen: () => void;
}

const TRACKS = [
  { title: 'Medianoche en Shinjuku', artist: 'Kora & Vex', duration: 214 },
  { title: 'Reflejo de Lluvia', artist: 'Sofía Alarcón', duration: 192 },
  { title: 'Pulso de Cristal', artist: 'Norte Nocturno', duration: 248 },
];

const SAMPLE_NOTIFICATIONS = [
  {
    app: 'WhatsApp',
    sender: 'Mateo Rivera',
    message: 'Ya probé el APK en el Xiaomi 14 con HyperOS y va fluidísimo.',
    time: 'ahora',
  },
  {
    app: 'Gmail',
    sender: 'Android Developers',
    message: 'Tu compilación de release v1.0.0 pasó las verificaciones.',
    time: 'hace 2 min',
  },
  {
    app: 'Sistema',
    sender: 'HyperOS Seguridad',
    message: 'DynamicNotch está protegido en el inicio automático.',
    time: 'hace 5 min',
  },
];

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function buildSpringEasing(stiffness: number, damping: number): {
  durationMs: number;
  easing: string;
} {
  const stiffnessNorm = Math.min(Math.max((stiffness - 180) / 620, 0), 1);
  const durationMs = Math.round(320 - stiffnessNorm * 110);
  const overshoot = 1 + Math.max(0, (1 - damping) * 0.55);
  return { durationMs, easing: `cubic-bezier(0.22, ${overshoot.toFixed(2)}, 0.36, 1)` };
}

export const DynamicNotchSimulator: React.FC<DynamicNotchSimulatorProps> = ({
  config,
  mode,
  expanded,
  onModeChange,
  onExpandedChange,
  onToggleFullscreen,
}) => {
  const device = useMemo(
    () => DEVICE_PRESETS.find((d) => d.id === config.deviceId) ?? DEVICE_PRESETS[0],
    [config.deviceId]
  );
  const theme = useMemo(
    () => ACCENT_THEMES.find((t) => t.id === config.themeId) ?? ACCENT_THEMES[0],
    [config.themeId]
  );

  // Dos estados mutuamente excluyentes (nunca true al mismo tiempo)
  const [isCapsuleVisible, setIsCapsuleVisible] = useState(!expanded);
  const [isExpandedVisible, setIsExpandedVisible] = useState(expanded);
  const openTimerRef = useRef<number | null>(null);
  const restoreTimerRef = useRef<number | null>(null);
  const suppressCapsuleAfterReplyRef = useRef(false);

  const clearTimers = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }
  };

  useEffect(() => () => clearTimers(), []);

  // Sincroniza cambios externos (prop expanded) respetando exclusión mutua y delays 100ms / 200ms
  useEffect(() => {
    clearTimers();
    if (expanded && mode !== 'idle') {
      if (!isExpandedVisible) {
        setIsCapsuleVisible(false);
        openTimerRef.current = window.setTimeout(() => {
          setIsExpandedVisible(true);
          openTimerRef.current = null;
        }, 100);
      }
    } else if (!expanded) {
      setIsExpandedVisible(false);
      if (suppressCapsuleAfterReplyRef.current) {
        setIsCapsuleVisible(false);
      } else if (isExpandedVisible) {
        restoreTimerRef.current = window.setTimeout(() => {
          setIsCapsuleVisible(true);
          restoreTimerRef.current = null;
        }, 200);
      } else {
        setIsCapsuleVisible(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded, mode]);

  const openExpandedWindow = () => {
    if (mode === 'idle' || isExpandedVisible) return;
    clearTimers();
    setIsCapsuleVisible(false); // Cápsula: fadeOut + scaleOut
    onExpandedChange(true);
    openTimerRef.current = window.setTimeout(() => {
      setIsExpandedVisible(true); // 100ms después: ventana fadeIn + scaleIn
      openTimerRef.current = null;
    }, 100);
  };

  const closeExpandedWindow = () => {
    if (!isExpandedVisible) return;
    clearTimers();
    setIsExpandedVisible(false); // Ventana: fadeOut
    onExpandedChange(false);
    restoreTimerRef.current = window.setTimeout(() => {
      setIsCapsuleVisible(true); // 200ms después: cápsula fadeIn + scaleIn
      restoreTimerRef.current = null;
    }, 200);
  };

  // Estado de música
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsedTrack, setElapsedTrack] = useState(74);

  // Estado de llamada
  const [callAccepted, setCallAccepted] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);

  // Estado de temporizador / cronómetro
  const [isStopwatch, setIsStopwatch] = useState(false);
  const [timerRunning, setTimerRunning] = useState(true);
  const [timerRemaining, setTimerRemaining] = useState(165);
  const [timerTotal, setTimerTotal] = useState(180);
  const [stopwatchSec, setStopwatchSec] = useState(42);

  // Estado de batería y notificación
  const [batteryLevel, setBatteryLevel] = useState(84);
  const [notifIndex, setNotifIndex] = useState(0);
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyDraft, setReplyDraft] = useState('');
  const [replyFeedback, setReplyFeedback] = useState<string | null>(null);
  const [wallpaperFailed, setWallpaperFailed] = useState(false);
  const [albumFailed, setAlbumFailed] = useState(false);

  const track = TRACKS[trackIndex];
  const notification = SAMPLE_NOTIFICATIONS[notifIndex];
  const springMotion = useMemo(
    () => buildSpringEasing(config.springStiffness, config.springDamping),
    [config.springStiffness, config.springDamping]
  );

  useEffect(() => {
    if (mode !== 'music' || !isPlaying) return;
    const id = window.setInterval(() => {
      setElapsedTrack((prev) => {
        if (prev + 1 >= track.duration) {
          setTrackIndex((i) => (i + 1) % TRACKS.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, isPlaying, track.duration]);

  useEffect(() => {
    if (mode === 'call') {
      setCallAccepted(false);
      setCallSeconds(0);
    }
  }, [mode]);

  useEffect(() => {
    if (mode !== 'call' || !callAccepted) return;
    const id = window.setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [mode, callAccepted]);

  useEffect(() => {
    if (mode !== 'timer' || !timerRunning) return;
    const id = window.setInterval(() => {
      if (isStopwatch) {
        setStopwatchSec((s) => s + 1);
      } else {
        setTimerRemaining((prev) => (prev > 0 ? prev - 1 : 0));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, timerRunning, isStopwatch]);

  useEffect(() => {
    if (mode !== 'battery') return;
    const id = window.setInterval(() => {
      setBatteryLevel((prev) => (prev >= 100 ? 78 : prev + 1));
    }, 1800);
    return () => window.clearInterval(id);
  }, [mode]);

  const capsuleWidthPercent = config.capsuleWidthPercent ?? 55;
  const progressFraction = track.duration > 0 ? elapsedTrack / track.duration : 0;
  const timerFraction = timerTotal > 0 ? timerRemaining / timerTotal : 0;

  const eventTabs: Array<{ id: NotchEventMode; label: string; icon: React.ReactNode }> = [
    { id: 'idle', label: 'Reposo', icon: <Minimize2 className="w-3.5 h-3.5" /> },
    { id: 'music', label: 'Música', icon: <Music2 className="w-3.5 h-3.5" /> },
    { id: 'call', label: 'Llamada', icon: <Phone className="w-3.5 h-3.5" /> },
    { id: 'timer', label: 'Timer', icon: <Clock className="w-3.5 h-3.5" /> },
    { id: 'battery', label: 'Batería', icon: <BatteryCharging className="w-3.5 h-3.5" /> },
    { id: 'notification', label: 'Notificación', icon: <Bell className="w-3.5 h-3.5" /> },
  ];

  const handleSelectEvent = (next: NotchEventMode) => {
    suppressCapsuleAfterReplyRef.current = false;
    onModeChange(next);
    if (next === 'idle') {
      closeExpandedWindow();
    } else {
      clearTimers();
      setIsCapsuleVisible(false);
      onExpandedChange(true);
      openTimerRef.current = window.setTimeout(() => {
        setIsExpandedVisible(true);
        openTimerRef.current = null;
      }, 100);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Selector rápido de eventos interactivos */}
      <div className="w-full flex flex-wrap items-center justify-center gap-1 p-1 rounded-xl bg-[#111116] border border-white/[0.08]">
        {eventTabs.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectEvent(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                active
                  ? 'bg-[#1E1E28] text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Marco físico de teléfono Android 13+ / HyperOS */}
      <div className="relative select-none">
        <div
          aria-hidden="true"
          className="absolute -inset-6 rounded-[64px] opacity-25 blur-3xl pointer-events-none transition-opacity duration-500"
          style={{
            background:
              config.showBorderGlow && mode !== 'idle' ? theme.cssGradient : 'transparent',
          }}
        />

        <div className="relative w-[338px] sm:w-[356px] h-[680px] sm:h-[710px] rounded-[50px] p-[9px] bg-[#1C1C23] border border-white/[0.14] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.9)]">
          <div className="relative w-full h-full rounded-[41px] overflow-hidden bg-[#050507]">
            {/* Fondo HyperOS o escena inmersiva */}
            {config.fullscreenDemo ? (
              <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#09090C] flex flex-col justify-between p-6">
                <div className="pt-20 text-center">
                  <p className="text-[11px] text-zinc-300/80 font-mono tabular-nums">
                    MODO PANTALLA COMPLETA · SHORT_EDGES
                  </p>
                  <p className="mt-2 text-sm text-zinc-200 font-medium">
                    La ventana expandida aparece 14 dp debajo del notch sin recortar el contenido.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/40 backdrop-blur-md p-4">
                  <div className="flex items-center justify-between text-xs text-zinc-300 mb-2">
                    <span>Video 21:9 · Reproduciendo</span>
                    <span className="font-mono tabular-nums">120 Hz</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full w-2/3 rounded-full"
                      style={{ background: theme.cssGradient }}
                    />
                  </div>
                </div>
              </div>
            ) : !wallpaperFailed ? (
              <img
                src={GENERATED_ASSETS.wallpaper}
                alt="Fondo de pantalla oscuro estilo HyperOS"
                referrerPolicy="no-referrer"
                onError={() => setWallpaperFailed(true)}
                className="absolute inset-0 w-full h-full object-cover opacity-95"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-b from-[#050507] via-[#0E0D17] to-[#1A142B]" />
            )}

            {/* Barra de estado del sistema */}
            <div className="relative z-10 flex items-center justify-between px-7 pt-[14px] text-[12px] font-medium text-white/90">
              <span className="font-mono tabular-nums tracking-tight">19:42</span>
              <div className="flex items-center gap-1.5 text-white/85">
                <Wifi className="w-3.5 h-3.5" />
                <span className="font-mono tabular-nums text-[11px]">{batteryLevel}%</span>
                <div className="w-[18px] h-[10px] rounded-[3px] border border-white/60 p-[1.5px] flex items-center">
                  <div
                    className="h-full rounded-[1px] bg-white transition-all duration-300"
                    style={{ width: `${batteryLevel}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Cámara frontal / Recorte físico de referencia */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 z-30 bg-[#050508] border border-white/[0.08] flex items-center justify-center"
              style={{
                width: `${device.cameraWidth}px`,
                height: `${device.cameraHeight}px`,
                top: `${device.cameraTopOffset}px`,
                borderRadius: device.cameraRadius,
                transform: 'translateX(-50%)',
              }}
            >
              <div className="w-[5px] h-[5px] rounded-full bg-[#1C2A4A]/90 ring-1 ring-[#3B82F6]/30" />
            </div>

            {/* Capa para detectar toques fuera de la ventana expandida */}
            {isExpandedVisible && (
              <div
                aria-label="Cerrar ventana expandida"
                onClick={closeExpandedWindow}
                className="absolute inset-0 z-30 bg-black/25 cursor-pointer"
              />
            )}

            {/* === 1. CÁPSULA PEQUEÑA EN EL NOTCH (isCapsuleVisible) === */}
            <div
              className="absolute left-0 right-0 z-40 flex justify-center pointer-events-none"
              style={{
                top: `${config.offsetY}px`,
                transform: `translateX(${config.offsetX}px)`,
              }}
            >
              <button
                type="button"
                onClick={openExpandedWindow}
                aria-hidden={!isCapsuleVisible}
                tabIndex={isCapsuleVisible ? 0 : -1}
                aria-label="Abrir ventana expandida de DynamicNotch"
                className={`relative overflow-hidden shadow-[0_10px_28px_-10px_rgba(0,0,0,0.8)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                  isCapsuleVisible ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
                }`}
                style={{
                  width: `${capsuleWidthPercent}%`,
                  height: `${config.baseHeight}px`,
                  borderRadius: `${config.cornerRadius}px`,
                  opacity: isCapsuleVisible ? 1 : 0,
                  transform: isCapsuleVisible ? 'scale(1)' : 'scale(0.74)',
                  backgroundColor: '#000000',
                  transitionProperty: 'opacity, transform',
                  transitionDuration: '250ms',
                  transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <div
                  className="w-full h-full px-3 flex items-center justify-between text-white"
                  style={{
                    borderRadius: `${config.cornerRadius}px`,
                  }}
                >
                  {mode === 'music' && (
                    <>
                      <div className="w-5 h-5 rounded-full overflow-hidden shrink-0 bg-zinc-800">
                        {!albumFailed ? (
                          <img
                            src={GENERATED_ASSETS.albumCover}
                            alt={track.title}
                            referrerPolicy="no-referrer"
                            onError={() => setAlbumFailed(true)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Music2 className="w-3 h-3 m-1 text-zinc-300" />
                        )}
                      </div>
                      <EqualizerBars playing={isPlaying} gradient={theme.cssGradient} compact />
                    </>
                  )}
                  {mode === 'call' && (
                    <>
                      <Phone className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-[11px] font-mono tabular-nums text-emerald-300">
                        {callAccepted ? formatClock(callSeconds) : 'Entrante'}
                      </span>
                    </>
                  )}
                  {mode === 'timer' && (
                    <>
                      <CircularProgress
                        fraction={isStopwatch ? (stopwatchSec % 60) / 60 : timerFraction}
                        color={theme.tertiaryHex}
                        size={16}
                        stroke={2.5}
                      />
                      <span
                        className="text-[11px] font-mono tabular-nums font-semibold"
                        style={{ color: theme.tertiaryHex }}
                      >
                        {formatClock(isStopwatch ? stopwatchSec : timerRemaining)}
                      </span>
                    </>
                  )}
                  {mode === 'battery' && (
                    <>
                      <BatteryCharging className="w-4 h-4 text-emerald-400" />
                      <span className="text-[11px] font-mono tabular-nums text-emerald-300 font-semibold">
                        {batteryLevel}%
                      </span>
                    </>
                  )}
                  {mode === 'notification' && (
                    <>
                      <MessageSquare
                        className="w-3.5 h-3.5"
                        style={{ color: theme.secondaryHex }}
                      />
                      <span className="text-[11px] text-zinc-200 truncate max-w-[96px]">
                        {notification.app}
                      </span>
                    </>
                  )}
                </div>
              </button>
            </div>

            {/* === 2. VENTANA EXPANDIDA UNIFICADA (14dp debajo del notch · maxWidth 88% · 20dp esquinas · blur) === */}
            <div
              aria-hidden={!isExpandedVisible}
              className={`absolute left-0 right-0 z-40 flex justify-center ${
                isExpandedVisible ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
              style={{
                top: `${config.offsetY + config.baseHeight + 14}px`,
                opacity: isExpandedVisible ? 1 : 0,
                transform: isExpandedVisible ? 'scale(1)' : 'scale(0.88)',
                transitionProperty: 'opacity, transform',
                transitionDuration: isExpandedVisible ? '220ms' : '180ms',
                transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              {/* 2. VENTANA EXPANDIDA: CRISTAL REAL iOS (distinto al negro sólido de la cápsula) */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-[88%] h-[88px] rounded-[20px] backdrop-blur-3xl backdrop-saturate-150 shadow-[0_8px_24px_rgba(0,0,0,0.45)] overflow-hidden"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.12) 100%)',
                }}
              >
                {/* Contenedor único equivalente a BaseExpandedContainer.kt */}
                <div className="w-full h-full px-3.5 py-2 flex items-center gap-2.5 text-white/95 overflow-hidden">
                  <div className="flex-1 min-w-0 h-full flex items-center">
                    {/* Contenido compacto de Música (2 filas · sin barra de progreso ni tiempos) */}
                    {mode === 'music' && (
                      <div className="w-full h-full flex flex-col justify-between">
                        {/* Fila 1: [Carátula 40dp] [Canción + Artista en 2 líneas] [Ecualizador] */}
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-10 rounded-[10px] overflow-hidden shrink-0 bg-zinc-800 border border-white/10">
                            {!albumFailed ? (
                              <img
                                src={GENERATED_ASSETS.albumCover}
                                alt={track.title}
                                referrerPolicy="no-referrer"
                                onError={() => setAlbumFailed(true)}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Music2 className="w-4 h-4 text-[#F97316]" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[12px] font-semibold text-white truncate leading-tight">
                              {track.title}
                            </p>
                            <p className="text-[11px] text-zinc-400 truncate leading-tight mt-0.5">
                              {track.artist}
                            </p>
                          </div>
                          <EqualizerBars
                            playing={isPlaying}
                            gradient="linear-gradient(180deg, #F97316 0%, #EF4444 100%)"
                            compact
                          />
                        </div>

                        {/* Fila 2: [Atrás pequeño] [Play/Pausa pequeño] [Adelante pequeño] */}
                        <div className="flex items-center justify-center gap-3.5">
                          <button
                            type="button"
                            onClick={() => {
                              setTrackIndex((i) => (i - 1 + TRACKS.length) % TRACKS.length);
                              setElapsedTrack(0);
                            }}
                            className="w-6 h-6 rounded-full flex items-center justify-center text-zinc-200 hover:bg-white/10 transition-colors"
                            aria-label="Anterior"
                          >
                            <SkipBack className="w-3.5 h-3.5 fill-current" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsPlaying((p) => !p)}
                            className="w-[26px] h-[26px] rounded-full text-white flex items-center justify-center hover:scale-105 transition-transform"
                            style={{
                              background: 'linear-gradient(120deg, #F97316 0%, #EF4444 100%)',
                            }}
                            aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                          >
                            {isPlaying ? (
                              <Pause className="w-3 h-3 fill-current" />
                            ) : (
                              <Play className="w-3 h-3 fill-current ml-0.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setTrackIndex((i) => (i + 1) % TRACKS.length);
                              setElapsedTrack(0);
                            }}
                            className="w-6 h-6 rounded-full flex items-center justify-center text-zinc-200 hover:bg-white/10 transition-colors"
                            aria-label="Siguiente"
                          >
                            <SkipForward className="w-3.5 h-3.5 fill-current" />
                          </button>
                        </div>
                      </div>
                    )}

                    {mode === 'call' && (
                      <div className="w-full flex items-center justify-between gap-2 min-w-0">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className="relative w-10 h-10 shrink-0">
                            {!callAccepted && (
                              <span
                                aria-hidden="true"
                                className="call-ring absolute inset-0 rounded-full border border-emerald-400/60"
                              />
                            )}
                            <div className="relative w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold text-xs flex items-center justify-center">
                              EM
                            </div>
                          </div>
                          <div className="min-w-0">
                            <p className="text-[12px] font-semibold text-white truncate leading-tight">
                              Elena Martínez
                            </p>
                            <p className="text-[11px] text-zinc-400 font-mono tabular-nums truncate mt-0.5">
                              {callAccepted
                                ? `En llamada · ${formatClock(callSeconds)}`
                                : 'Entrante · Móvil'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleSelectEvent('idle')}
                            aria-label="Colgar llamada"
                            className="w-[30px] h-[30px] rounded-full bg-rose-500 text-white flex items-center justify-center hover:bg-rose-400 transition-colors"
                          >
                            <PhoneOff className="w-3.5 h-3.5" />
                          </button>
                          {!callAccepted && (
                            <button
                              type="button"
                              onClick={() => setCallAccepted(true)}
                              aria-label="Responder llamada"
                              className="w-[30px] h-[30px] rounded-full bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-400 transition-colors"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {mode === 'timer' && (
                      <div className="w-full flex items-center justify-between gap-2 min-w-0">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CircularProgress
                            fraction={isStopwatch ? (stopwatchSec % 60) / 60 : timerFraction}
                            color={theme.tertiaryHex}
                            size={38}
                            stroke={3}
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setIsStopwatch((s) => !s)}
                              className="text-[11px] text-zinc-400 hover:text-white underline underline-offset-2 block truncate leading-tight"
                            >
                              {isStopwatch ? 'Cronómetro' : 'Temporizador'}
                            </button>
                            <p className="text-[18px] font-bold text-white font-mono tabular-nums leading-tight mt-0.5">
                              {formatClock(isStopwatch ? stopwatchSec : timerRemaining)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {!isStopwatch && (
                            <button
                              type="button"
                              onClick={() => {
                                setTimerRemaining((r) => r + 30);
                                setTimerTotal((t) => Math.max(t, timerRemaining + 30));
                              }}
                              className="px-1.5 py-1 rounded-full bg-white/10 text-[10px] font-mono text-zinc-100 hover:bg-white/20"
                            >
                              +30s
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setTimerRunning((r) => !r)}
                            aria-label={timerRunning ? 'Pausar' : 'Reanudar'}
                            className="w-7 h-7 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25"
                          >
                            {timerRunning ? (
                              <Pause className="w-3 h-3" />
                            ) : (
                              <Play className="w-3 h-3 ml-0.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (isStopwatch) setStopwatchSec(0);
                              else {
                                setTimerRemaining(165);
                                setTimerTotal(180);
                              }
                            }}
                            aria-label="Reiniciar"
                            className="w-7 h-7 rounded-full bg-white/10 text-zinc-200 flex items-center justify-center hover:bg-white/20"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}

                    {mode === 'battery' && (
                      <div className="w-full flex flex-col justify-center gap-2 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-emerald-500/18 flex items-center justify-center shrink-0">
                              <BatteryCharging className="w-5 h-5 text-emerald-400" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[12px] font-semibold text-white truncate leading-tight">
                                Cargando batería
                              </p>
                              <p className="text-[11px] text-zinc-400 truncate leading-tight mt-0.5">
                                HyperCharge · 67 W
                              </p>
                            </div>
                          </div>
                          <span className="text-[16px] font-bold font-mono tabular-nums text-emerald-400 shrink-0">
                            {batteryLevel}%
                          </span>
                        </div>
                        <div className="h-1 w-full rounded-full bg-white/12 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-500"
                            style={{ width: `${batteryLevel}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {mode === 'notification' && (
                      <div className="w-full h-full flex flex-col justify-between min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-white"
                            style={{ background: theme.cssGradient }}
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1 text-[11px] text-white/75 truncate leading-tight">
                              <span className="font-semibold text-white/95 truncate">
                                {notification.app} · {notification.sender}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="shrink-0">{notification.time}</span>
                            </div>
                            <p className="text-[11px] text-white/80 truncate leading-tight mt-0.5">
                              {replyFeedback ?? notification.message}
                            </p>
                          </div>
                        </div>

                        {showReplyInput ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (!replyDraft.trim()) return;
                              suppressCapsuleAfterReplyRef.current = true;
                              setReplyDraft('');
                              setShowReplyInput(false);
                              setReplyFeedback(null);
                              clearTimers();
                              setIsExpandedVisible(false);
                              setIsCapsuleVisible(false);
                              onExpandedChange(false);
                              onModeChange('idle');
                            }}
                            className="w-full h-6 rounded-full bg-black/40 pl-2.5 pr-1 flex items-center gap-1.5"
                          >
                            <input
                              type="text"
                              value={replyDraft}
                              onChange={(e) => setReplyDraft(e.target.value)}
                              placeholder="Escribe una respuesta..."
                              className="flex-1 min-w-0 bg-transparent text-[11px] text-white placeholder:text-white/60 outline-none"
                            />
                            <button
                              type="submit"
                              aria-label="Enviar respuesta"
                              className="w-4 h-4 rounded-full bg-black/40 hover:bg-black/55 flex items-center justify-center text-white/90 shrink-0"
                            >
                              <Send className="w-2.5 h-2.5" />
                            </button>
                          </form>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setShowReplyInput(true)}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/40 hover:bg-black/55 text-[10px] font-medium text-white/90 transition-colors"
                            >
                              <Reply className="w-2.5 h-2.5" />
                              <span>Responder</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReplyFeedback('Marcado como leído');
                                window.setTimeout(() => setReplyFeedback(null), 1600);
                              }}
                              className="px-2.5 py-0.5 rounded-full bg-black/40 hover:bg-black/55 text-[10px] font-medium text-white/90 transition-colors"
                            >
                              Leído
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Botón X único compartido en la misma posición en los 5 modos */}
                  <button
                    type="button"
                    onClick={closeExpandedWindow}
                    aria-label="Cerrar ventana"
                    className="w-[26px] h-[26px] rounded-full bg-white/12 hover:bg-white/20 text-zinc-100 flex items-center justify-center transition-colors shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Reloj de pantalla de bloqueo */}
            {!config.fullscreenDemo && (
              <div className="relative z-10 mt-64 text-center px-6 pointer-events-none">
                <p className="text-xs text-zinc-300/80 tracking-wide">Sábado, 19 de diciembre</p>
                <p className="mt-1 text-6xl font-semibold tracking-tight text-white/95 font-display tabular-nums">
                  19:42
                </p>
              </div>
            )}

            {/* Dock inferior */}
            <div className="absolute bottom-5 left-5 right-5 z-20 flex flex-col items-center gap-3">
              {mode === 'notification' && (
                <button
                  type="button"
                  onClick={() => setNotifIndex((i) => (i + 1) % SAMPLE_NOTIFICATIONS.length)}
                  className="px-3 py-1.5 rounded-lg bg-black/55 backdrop-blur-md border border-white/12 text-[11px] text-zinc-200 hover:bg-black/75 transition-colors"
                >
                  Siguiente notificación de prueba
                </button>
              )}
              <div className="w-full flex items-center justify-between text-[11px] text-zinc-300/85 px-1">
                <span>
                  {device.name} · {device.osLabel}
                </span>
                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/50 backdrop-blur-md border border-white/12 hover:bg-black/70 text-zinc-100 transition-colors"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>{config.fullscreenDemo ? 'Ver inicio' : 'Pantalla completa'}</span>
                </button>
              </div>
              <div className="w-28 h-1 rounded-full bg-white/45" />
            </div>
          </div>
        </div>
      </div>

      {/* Estado transparente en vivo para probar isCapsuleVisible / isExpandedVisible */}
      <p className="text-xs text-zinc-400 text-center font-mono tabular-nums">
        isCapsuleVisible: {String(isCapsuleVisible)} · isExpandedVisible: {String(isExpandedVisible)} · BaseExpandedContainer: 88% × 88dp · +14dp · 20dp
      </p>
    </div>
  );
};

function EqualizerBars({
  playing,
  gradient,
  compact = false,
}: {
  playing: boolean;
  gradient: string;
  compact?: boolean;
}) {
  const heights = compact ? [8, 12, 7, 11] : [14, 20, 11, 18, 15];
  const delays = ['0s', '0.18s', '0.36s', '0.12s', '0.28s'];

  return (
    <div
      className="flex items-end gap-[2.5px] shrink-0"
      style={{ height: compact ? '14px' : '22px' }}
      aria-hidden="true"
    >
      {heights.map((h, idx) => (
        <span
          key={idx}
          className={`w-[2.5px] rounded-full ${playing ? 'eq-bar' : ''}`}
          style={{
            height: `${h}px`,
            background: gradient,
            animationDelay: delays[idx],
            transform: playing ? undefined : 'scaleY(0.32)',
          }}
        />
      ))}
    </div>
  );
}

function CircularProgress({
  fraction,
  color,
  size,
  stroke,
}: {
  fraction: number;
  color: string;
  size: number;
  stroke: number;
}) {
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.min(Math.max(fraction, 0), 1);
  const offset = circumference * (1 - clamped);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90 shrink-0">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 300ms linear' }}
      />
    </svg>
  );
}
