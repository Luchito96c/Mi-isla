import { useEffect, useMemo, useState } from 'react';
import {
  BatteryCharging,
  Check,
  Ear,
  ExternalLink,
  Keyboard,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Reply,
  Send,
  Share2,
  ShieldCheck,
  SkipBack,
  SkipForward,
  X,
  Zap,
} from 'lucide-react';
import type { IslandNotification } from '../../types/smartIsland';
import { MUSIC_TRACKS } from '../../data/musicTracks';
import { AppLogoBadge } from './AppLogoBadge';
import {
  AnimatedFlashlightIcon,
  AnimatedHourglassIcon,
  AnimatedStopwatchIcon,
  AnimatedWeatherIcon,
  type WeatherCondition,
} from './AnimatedWindowIcons';
import {
  ChargingCaseIcon,
  CompactEarbudIcon,
  LeftEarbudIcon,
  RightEarbudIcon,
} from './EarbudIcons';
import { FeatureIcon } from './FeatureIcon';
import contactCamila from '../../assets/images/contact_camila_1797900887774.jpg';
import contactJuan from '../../assets/images/contact_juan_1797907736013.jpg';
import contactMama from '../../assets/images/contact_mama_1797907328035.jpg';
import contactSofia from '../../assets/images/contact_sofia_1797900888382.jpg';
import sharedPhotoCajamarca from '../../assets/images/shared_photo_cajamarca_1797907735180.jpg';
import whatsappChatBg from '../../assets/images/whatsapp_chat_bg_1797900889299.jpg';

interface FloatingNotificationWindowProps {
  notification: IslandNotification;
  isClosing?: boolean;
  musicPlaying: boolean;
  musicTrackIndex: number;
  musicSec: number;
  liveBatteryPct: number;
  liveBatteryMins: number;
  timerPaused?: boolean;
  timerTotalSec?: number;
  timerRemainingSec?: number;
  timerFinished?: boolean;
  onToggleTimerPause?: () => void;
  onStopTimer?: () => void;
  onTestTimerFinish?: () => void;
  onToggleMusicPlaying: () => void;
  onChangeMusicTrack: (index: number) => void;
  onSeekMusicSec: (sec: number) => void;
  onClose: (id: string) => void;
  onReply: (id: string, text: string) => void;
  whatsAppDraft?: string;
  whatsAppSentText?: string | null;
  keyboardOpen?: boolean;
  onChangeWhatsAppDraft?: (val: string) => void;
  onToggleKeyboard?: () => void;
  onFocusWhatsAppInput?: () => void;
  onSendWhatsAppReply?: (text: string) => void;
  headphonesMode?: 'anc' | 'transparent';
  headphonesLeftPct?: number;
  headphonesRightPct?: number;
  headphonesCasePct?: number;
  onChangeHeadphonesMode?: (mode: 'anc' | 'transparent') => void;
  onDisconnectHeadphones?: () => void;
  nearbyPhase?: 'incoming' | 'downloading' | 'received';
  nearbyPct?: number;
  onAcceptNearby?: () => void;
  onRejectNearby?: () => void;
  onOpenNearbyFile?: () => void;
  flashlightOn?: boolean;
  flashlightFlashKey?: number;
  onToggleFlashlight?: () => void;
  accentColor: string;
}

const formatSec = (s: number) => {
  const m = Math.floor(s / 60);
  const rem = Math.max(0, Math.floor(s % 60));
  return `${m}:${String(rem).padStart(2, '0')}`;
};

const formatMMSS = (s: number) => {
  const m = Math.floor(s / 60);
  const rem = Math.max(0, Math.floor(s % 60));
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
};

export function FloatingNotificationWindow({
  notification,
  isClosing = false,
  musicPlaying,
  musicTrackIndex,
  musicSec,
  liveBatteryPct,
  liveBatteryMins,
  timerPaused = false,
  timerTotalSec = 300,
  timerRemainingSec = 299,
  timerFinished = false,
  onToggleTimerPause,
  onStopTimer,
  onTestTimerFinish,
  onToggleMusicPlaying,
  onChangeMusicTrack,
  onSeekMusicSec,
  onClose,
  onReply,
  whatsAppDraft = '',
  whatsAppSentText = null,
  keyboardOpen = false,
  onChangeWhatsAppDraft,
  onToggleKeyboard,
  onFocusWhatsAppInput,
  onSendWhatsAppReply,
  headphonesMode = 'anc',
  headphonesLeftPct = 80,
  headphonesRightPct = 75,
  headphonesCasePct = 60,
  onChangeHeadphonesMode,
  onDisconnectHeadphones,
  nearbyPhase = 'incoming',
  nearbyPct = 0,
  onAcceptNearby,
  onRejectNearby,
  onOpenNearbyFile,
  flashlightOn = false,
  flashlightFlashKey = 0,
  onToggleFlashlight,
  accentColor,
}: FloatingNotificationWindowProps) {
  const [modeBuzzKey, setModeBuzzKey] = useState(0);
  // Clase universal de entrada pop y salida achicada para TODOS los logos dentro de la ventana
  const logoMotionClass = isClosing ? 'si-logo-pop-out' : 'si-logo-pop-in';

  // Estado animado de Clima (Sol / Nube / Lluvia + conteo 0° -> 24°)
  const [weatherCondition, setWeatherCondition] = useState<WeatherCondition>('sun');
  const [animatedTemp, setAnimatedTemp] = useState(0);

  // Estado animado de Cronómetro (milisegundos en vivo + Play / Pausa)
  const [stopwatchRunning, setStopwatchRunning] = useState(true);
  const [stopwatchMs, setStopwatchMs] = useState(12450);

  // Detección de categoría especial
  const type = useMemo(() => {
    const id = notification.demoId;
    if (notification.kind === 'music' || id === 'demo-music' || id === 'demo-ytmusic') return 'music';
    if (notification.kind === 'call' || id === 'demo-call' || id === 'demo-call-active' || id === 'demo-call-mama') return 'call';
    if (id === 'demo-download' || id === 'demo-upload' || id === 'demo-copy') return 'transfer';
    if (notification.kind === 'power') return 'power';
    if (id === 'demo-whatsapp' || id === 'demo-instagram' || id === 'demo-tiktok' || notification.icon === 'message') {
      return 'message';
    }
    if (notification.kind === 'connectivity') return 'connectivity';
    if (id === 'demo-timer' || id === 'demo-stopwatch' || notification.kind === 'timer') return 'timer';
    if (id === 'demo-screen-rec' || id === 'demo-audio-rec' || id === 'demo-voice-note') return 'recording';
    return 'general';
  }, [notification]);

  // 1. Track de Música sincronizado con cápsula persistente
  const track = MUSIC_TRACKS[musicTrackIndex] ?? MUSIC_TRACKS[0];
  const musicSourceName = notification.demoId === 'demo-ytmusic' ? 'YouTube Music' : 'Spotify';

  // 2. Estado Descargas/Subidas (porcentaje y MB subiendo en vivo)
  const [transferPct, setTransferPct] = useState(notification.progress ?? 78);

  // 3. Estado WhatsApp / Mensajes (efecto máquina de escribir + responder)
  const fullMessageText = notification.replied
    ? `Respondido: "${notification.replyText}"`
    : notification.expandedSubtitle;
  const [typedLength, setTypedLength] = useState(0);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyDraft, setReplyDraft] = useState('');

  // 5. Estado Temporizador / Cronómetro (conteo en vivo)
  const [timerSec, setTimerSec] = useState(notification.demoId === 'demo-stopwatch' ? 19 : 59);
  const timerTotal = 60;

  // 6. Estado Grabación (contador en vivo desde 00:12)
  const [recSec, setRecSec] = useState(12);

  // Reinicio de estados locales cuando cambia la notificación (el progreso de música vive en App)
  useEffect(() => {
    setTransferPct(notification.progress ?? 78);
    setTypedLength(0);
    setReplyOpen(false);
    setReplyDraft('');
    setTimerSec(notification.demoId === 'demo-stopwatch' ? 19 : 59);
    setRecSec(12);
    if (notification.demoId === 'demo-weather') {
      setWeatherCondition('sun');
      setAnimatedTemp(0);
    }
    if (notification.demoId === 'demo-stopwatch') {
      setStopwatchRunning(true);
      setStopwatchMs(12450);
    }
  }, [notification.id, notification.demoId, notification.progress]);

  // Animación de conteo en vivo para Clima: 0° -> temperatura objetivo (24° sol, 19° nube, 15° lluvia)
  useEffect(() => {
    if (notification.demoId !== 'demo-weather') return;
    const targetTemp = weatherCondition === 'sun' ? 24 : weatherCondition === 'cloud' ? 19 : 15;
    setAnimatedTemp(0);
    const id = window.setInterval(() => {
      setAnimatedTemp((prev) => {
        if (prev >= targetTemp) {
          window.clearInterval(id);
          return targetTemp;
        }
        return prev + 1;
      });
    }, 34);
    return () => window.clearInterval(id);
  }, [notification.id, notification.demoId, weatherCondition]);

  // Cronómetro real con milisegundos (00:12.45 -> ...)
  useEffect(() => {
    if (notification.demoId !== 'demo-stopwatch' || !stopwatchRunning) return;
    let last = Date.now();
    const id = window.setInterval(() => {
      const now = Date.now();
      const delta = now - last;
      last = now;
      setStopwatchMs((prev) => prev + delta);
    }, 33);
    return () => window.clearInterval(id);
  }, [notification.demoId, stopwatchRunning]);

  // Avance en vivo de Descarga / Subida
  useEffect(() => {
    if (type !== 'transfer') return;
    const id = window.setInterval(() => {
      setTransferPct((prev) => (prev >= 100 ? 78 : prev + 1));
    }, 850);
    return () => window.clearInterval(id);
  }, [type]);

  // Efecto letra por letra para Mensajes / WhatsApp
  useEffect(() => {
    if (type !== 'message') return;
    setTypedLength(0);
    const id = window.setInterval(() => {
      setTypedLength((prev) => {
        if (prev >= fullMessageText.length) {
          window.clearInterval(id);
          return prev;
        }
        return prev + 1;
      });
    }, 34);
    return () => window.clearInterval(id);
  }, [type, fullMessageText]);

  // Conteo en vivo de Temporizador / Cronómetro
  useEffect(() => {
    if (type !== 'timer') return;
    const isStopwatch = notification.demoId === 'demo-stopwatch';
    const id = window.setInterval(() => {
      setTimerSec((prev) => {
        if (isStopwatch) return prev + 1;
        return prev > 0 ? prev - 1 : 59;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [type, notification.demoId]);

  // Conteo en vivo de Grabación
  useEffect(() => {
    if (type !== 'recording') return;
    const id = window.setInterval(() => {
      setRecSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [type]);

  const handleSendReply = () => {
    const clean = replyDraft.trim();
    if (!clean) return;
    onReply(notification.id, clean);
    setReplyDraft('');
    setReplyOpen(false);
  };

  // Fondo difuminado propio según tipo de notificación / app / carátula
  const renderBackdrop = () => {
    if (type === 'music') {
      return (
        <>
          <img
            key={`bg-${track.id}`}
            src={track.cover}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover scale-125 si-cover-fade"
            style={{ filter: 'blur(26px) saturate(1.25)' }}
          />
          <div className="absolute inset-0 bg-black/58" />
        </>
      );
    }

    if (type === 'message' && notification.demoId === 'demo-whatsapp') {
      return (
        <>
          <img
            src={whatsappChatBg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover scale-110"
            style={{ filter: 'blur(16px)' }}
          />
          <div className="absolute inset-0 bg-black/55" />
        </>
      );
    }

    if (notification.demoId === 'demo-weather') {
      if (weatherCondition === 'sun') {
        return (
          <div
            className="absolute inset-0 transition-all duration-500"
            style={{
              background:
                'radial-gradient(ellipse 95% 85% at 18% 25%, rgba(255, 208, 64, 0.34) 0%, transparent 70%), linear-gradient(155deg, rgba(46, 36, 14, 0.96) 0%, rgba(20, 17, 10, 0.98) 100%)',
            }}
          />
        );
      }
      if (weatherCondition === 'rain') {
        return (
          <div
            className="absolute inset-0 transition-all duration-500"
            style={{
              background:
                'radial-gradient(ellipse 95% 85% at 18% 25%, rgba(74, 170, 255, 0.34) 0%, transparent 70%), linear-gradient(155deg, rgba(14, 28, 46, 0.96) 0%, rgba(10, 14, 22, 0.98) 100%)',
            }}
          />
        );
      }
      return (
        <div
          className="absolute inset-0 transition-all duration-500"
          style={{
            background:
              'radial-gradient(ellipse 95% 85% at 18% 25%, rgba(186, 204, 228, 0.24) 0%, transparent 70%), linear-gradient(155deg, rgba(26, 30, 38, 0.96) 0%, rgba(14, 16, 20, 0.98) 100%)',
          }}
        />
      );
    }

    if (notification.demoId === 'demo-flashlight') {
      return (
        <div
          className="absolute inset-0 transition-all duration-300"
          style={{
            background: flashlightOn
              ? 'radial-gradient(ellipse 95% 85% at 18% 35%, rgba(255, 224, 102, 0.34) 0%, transparent 68%), linear-gradient(155deg, rgba(44, 36, 14, 0.96) 0%, rgba(16, 14, 10, 0.98) 100%)'
              : 'linear-gradient(155deg, rgba(28, 30, 34, 0.96) 0%, rgba(14, 14, 16, 0.98) 100%)',
          }}
        />
      );
    }

    if (notification.demoId === 'demo-nearby-share') {
      return (
        <>
          <img
            src={sharedPhotoCajamarca}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover scale-125"
            style={{ filter: 'blur(26px) saturate(1.1)' }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(160deg, rgba(10, 26, 18, 0.86) 0%, rgba(12, 16, 14, 0.94) 100%)',
            }}
          />
        </>
      );
    }

    if (type === 'call') {
      return (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 80% at 15% 40%, rgba(56, 184, 107, 0.34) 0%, transparent 65%), linear-gradient(135deg, rgba(16, 28, 20, 0.96) 0%, rgba(10, 12, 10, 0.98) 100%)',
          }}
        />
      );
    }

    if (type === 'recording') {
      return (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 75% at 18% 50%, rgba(235, 76, 76, 0.3) 0%, transparent 68%), rgba(16, 10, 10, 0.96)',
          }}
        />
      );
    }

    if (type === 'power') {
      if (notification.demoId === 'demo-plugged') {
        return (
          <div className="absolute inset-0 bg-[#0E130F]">
            <div
              className="absolute inset-0 si-green-breathe"
              style={{
                background:
                  'radial-gradient(ellipse 95% 85% at 50% 35%, rgba(87, 223, 142, 0.34) 0%, transparent 70%)',
              }}
            />
          </div>
        );
      }
      if (notification.demoId === 'demo-full') {
        return (
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 90% 80% at 50% 28%, rgba(87, 223, 142, 0.28) 0%, transparent 68%), #0E130F',
            }}
          />
        );
      }
      if (notification.demoId === 'demo-low') {
        return (
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 90% 80% at 35% 38%, rgba(239, 68, 68, 0.32) 0%, transparent 68%), #150C0C',
            }}
          />
        );
      }
      if (notification.demoId === 'demo-saver') {
        return (
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 90% 80% at 25% 40%, rgba(110, 231, 160, 0.26) 0%, transparent 68%), #0F1410',
            }}
          />
        );
      }
    }

    return (
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 95% 85% at 12% 22%, ${notification.accentColor}38 0%, transparent 66%), rgba(14, 12, 10, 0.95)`,
        }}
      />
    );
  };

  const musicPct = Math.min(100, (musicSec / track.duration) * 100);
  const transferMb = Math.round((transferPct / 100) * 200);
  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const timerProgress =
    notification.demoId === 'demo-stopwatch'
      ? ((timerSec % 60) / 60)
      : Math.max(0, timerSec / timerTotal);
  const ringOffset = ringCircumference * (1 - timerProgress);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      className={`relative w-full rounded-[26px] text-white overflow-hidden pointer-events-auto ${
        isClosing ? 'si-island-exit' : 'si-island-enter'
      }`}
      style={{
        border: '0.5px solid rgba(255, 255, 255, 0.25)',
        boxShadow: '0 20px 46px rgba(0, 0, 0, 0.72)',
      }}
    >
      {/* Fondo difuminado propio */}
      {renderBackdrop()}

      {/* Botón X arriba a la derecha (oculto en Nearby Share porque solo los botones cierran/cancelan) */}
      {notification.demoId !== 'demo-nearby-share' && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose(notification.id);
          }}
          aria-label={`Cerrar ${notification.title}`}
          className="absolute top-3 right-3 z-20 w-7 h-7 rounded-full bg-black/35 hover:bg-black/55 border border-white/15 text-white/85 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Contenido según tipo */}
      <div className="relative z-10 p-4">
        {/* 1. MÚSICA */}
        {type === 'music' && (
          <div className="space-y-3.5">
            <div className="flex items-center gap-3.5 pr-7">
              <div
                key={`cover-${track.id}`}
                className={`w-[64px] h-[64px] rounded-[16px] overflow-hidden shrink-0 shadow-lg border border-white/20 ${logoMotionClass} ${
                  musicPlaying && !isClosing ? 'si-cover-beat' : ''
                }`}
              >
                <img
                  src={track.cover}
                  alt="Carátula de la canción"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 mb-1">
                  <AppLogoBadge
                    demoId={notification.demoId}
                    icon="music"
                    accentColor={notification.accentColor}
                    size={15}
                  />
                  <span className="text-[11px] font-semibold text-white/80 tracking-tight truncate">
                    {musicSourceName}
                  </span>
                </div>
                <div className="text-[16px] font-bold text-white leading-tight truncate">
                  {track.title}
                </div>
                <div className="text-[12.5px] text-[#C9C2B5] truncate mt-0.5">
                  {track.artist}
                </div>
                <div className="mt-2 flex items-center gap-[3px] h-3">
                  {[0, 0.18, 0.34, 0.1].map((delay, i) => (
                    <span
                      key={i}
                      className={`w-[3px] h-full rounded-full ${musicPlaying ? 'si-wave-bar' : 'opacity-40'}`}
                      style={{
                        backgroundColor: accentColor,
                        animationDelay: `${delay}s`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Barra de progreso viva (interactiva) con puntito amarillo móvil */}
            <div className="space-y-1.5">
              <div className="relative h-2 rounded-full bg-white/20 flex items-center">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${musicPct}%`, backgroundColor: accentColor }}
                />
                <span
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full shadow-md transition-all duration-300 pointer-events-none"
                  style={{ left: `${musicPct}%`, backgroundColor: accentColor }}
                />
                <input
                  type="range"
                  min={0}
                  max={track.duration}
                  value={Math.min(musicSec, track.duration)}
                  onChange={(e) => onSeekMusicSec(Number(e.target.value))}
                  aria-label="Progreso de la canción"
                  className="absolute inset-0 w-full h-5 -top-1.5 opacity-0 cursor-pointer"
                />
              </div>
              <div className="flex justify-between text-[11px] font-medium text-[#C9C2B5] tabular-nums">
                <span>{formatSec(musicSec)}</span>
                <span>{formatSec(track.duration)}</span>
              </div>
            </div>

            {/* 3 botones grandes centrados */}
            <div className="flex items-center justify-center gap-6 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  onChangeMusicTrack((musicTrackIndex - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length);
                  onSeekMusicSec(0);
                }}
                aria-label="Anterior canción"
                className="w-11 h-11 rounded-full bg-white/12 hover:bg-white/22 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <SkipBack className="w-5 h-5 fill-current" />
              </button>

              <button
                type="button"
                onClick={onToggleMusicPlaying}
                aria-label={musicPlaying ? 'Pausar' : 'Reproducir'}
                className="w-13 h-13 rounded-full flex items-center justify-center cursor-pointer shadow-lg active:scale-95 transition-transform"
                style={{ backgroundColor: accentColor, color: '#1C1812' }}
              >
                {musicPlaying ? (
                  <Pause className="w-6 h-6 fill-current" />
                ) : (
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onChangeMusicTrack((musicTrackIndex + 1) % MUSIC_TRACKS.length);
                  onSeekMusicSec(0);
                }}
                aria-label="Siguiente canción"
                className="w-11 h-11 rounded-full bg-white/12 hover:bg-white/22 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <SkipForward className="w-5 h-5 fill-current" />
              </button>
            </div>
          </div>
        )}

        {/* 2. LLAMADAS */}
        {type === 'call' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 pr-7">
              <div className={`relative w-[58px] h-[58px] shrink-0 flex items-center justify-center ${logoMotionClass}`}>
                <span className="absolute inset-0 rounded-full border-2 border-[#38B86B]/70 si-call-ripple" />
                <span
                  className="absolute inset-0 rounded-full border-2 border-[#38B86B]/50 si-call-ripple"
                  style={{ animationDelay: '0.65s' }}
                />
                <img
                  src={notification.demoId === 'demo-call-mama' ? contactMama : contactCamila}
                  alt={notification.expandedTitle}
                  referrerPolicy="no-referrer"
                  className="relative w-[56px] h-[56px] rounded-full object-cover border-2 border-[#38B86B]"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-[16px] font-bold text-white truncate">
                  {notification.expandedTitle}
                </div>
                <div className="text-[12.5px] font-semibold text-[#7CE4A6] si-blink mt-0.5">
                  {notification.demoId === 'demo-call-mama'
                    ? 'Llamando... · Móvil'
                    : notification.demoId === 'demo-call-active'
                    ? 'En llamada · 01:42'
                    : 'Llamada entrante...'}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-8">
              <button
                type="button"
                onClick={() => onClose(notification.id)}
                aria-label={notification.demoId === 'demo-call-mama' ? 'Colgar llamada' : 'Rechazar llamada'}
                className="w-13 h-13 rounded-full bg-[#E54D4D] hover:bg-[#EE5E5E] text-white flex items-center justify-center shadow-lg cursor-pointer active:scale-95 transition-transform"
              >
                <PhoneOff className="w-5 h-5" />
              </button>
              {notification.demoId !== 'demo-call-mama' && (
                <button
                  type="button"
                  onClick={() => onClose(notification.id)}
                  aria-label="Contestar llamada"
                  className="w-13 h-13 rounded-full bg-[#38B86B] hover:bg-[#44CC7A] text-white flex items-center justify-center shadow-lg cursor-pointer active:scale-95 transition-transform"
                >
                  <Phone className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* 3. DESCARGAS / SUBIDAS / COPIAR */}
        {type === 'transfer' && (
          <div className="space-y-3 pr-7">
            <div className="flex items-center gap-3">
              <span
                className={`w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0 ${logoMotionClass}`}
                style={{
                  backgroundColor: `${notification.accentColor}26`,
                  color: notification.accentColor,
                }}
              >
                <span className="si-arrow-bob flex">
                  <FeatureIcon name={notification.icon} className="w-5 h-5" />
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[14.5px] font-bold text-white truncate">
                  {notification.expandedTitle}
                </div>
                <div className="text-[12px] text-[#C9C2B5] tabular-nums mt-0.5">
                  {transferMb} MB de 200 MB
                </div>
              </div>
              <span
                className="text-[17px] font-bold tabular-nums shrink-0"
                style={{ color: notification.accentColor }}
              >
                {transferPct}%
              </span>
            </div>

            <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full si-progress-stripes transition-all duration-500"
                style={{
                  width: `${transferPct}%`,
                  backgroundColor: notification.accentColor,
                }}
              />
            </div>
          </div>
        )}

        {/* 4. CARGA / BATERÍA (5 estados animados en vivo) */}
        {type === 'power' && (
          <div className="relative space-y-3 pr-5">
            {/* Flash verde inicial al conectar cargador rápido 67W */}
            {notification.demoId === 'demo-plugged' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[26px] bg-[#57DF8E]/35 si-green-flash-panel"
              />
            )}

            {/* Confetti de rayos amarillos y verdes al llegar a 100% */}
            {notification.demoId === 'demo-full' && liveBatteryPct >= 100 && (
              <div className="pointer-events-none absolute inset-x-0 top-6 flex justify-center z-20">
                {[
                  { tx: '-110px', ty: '-30px', rot: '-38deg', delay: '0s', color: '#F2D492' },
                  { tx: '-84px', ty: '-44px', rot: '-26deg', delay: '0.04s', color: '#57DF8E' },
                  { tx: '-58px', ty: '-32px', rot: '-18deg', delay: '0.02s', color: '#F2D492' },
                  { tx: '-34px', ty: '-48px', rot: '-12deg', delay: '0.07s', color: '#FFE066' },
                  { tx: '-14px', ty: '-38px', rot: '-5deg', delay: '0.05s', color: '#57DF8E' },
                  { tx: '4px', ty: '-52px', rot: '6deg', delay: '0.01s', color: '#F2D492' },
                  { tx: '24px', ty: '-40px', rot: '14deg', delay: '0.08s', color: '#FFE066' },
                  { tx: '48px', ty: '-46px', rot: '22deg', delay: '0.03s', color: '#57DF8E' },
                  { tx: '72px', ty: '-30px', rot: '30deg', delay: '0.06s', color: '#F2D492' },
                  { tx: '96px', ty: '-42px', rot: '38deg', delay: '0.09s', color: '#FFE066' },
                  { tx: '112px', ty: '-24px', rot: '42deg', delay: '0.04s', color: '#57DF8E' },
                ].map((c, idx) => (
                  <span
                    key={idx}
                    className="si-bolt-confetti absolute"
                    style={{
                      color: c.color,
                      animationDelay: c.delay,
                      ['--tx' as string]: c.tx,
                      ['--ty' as string]: c.ty,
                      ['--rot' as string]: c.rot,
                    }}
                  >
                    <Zap className="w-4 h-4 fill-current" />
                  </span>
                ))}
              </div>
            )}

            {/* Estado 1: PLUGGED IN (Carga rápida 67W con flash verde y rayo grande) */}
            {notification.demoId === 'demo-plugged' && (
              <div className="relative z-10 space-y-3">
                <div className="flex flex-col items-center text-center pt-1 gap-1">
                  <div className="inline-flex items-center gap-2.5">
                    <span className={`w-11 h-11 rounded-full bg-[#57DF8E]/20 border border-[#57DF8E]/45 flex items-center justify-center ${logoMotionClass}`}>
                      <Zap className="w-7 h-7 text-[#57DF8E] fill-[#F2D492] si-bolt-glow" />
                    </span>
                    <span className="text-[40px] font-bold text-white tabular-nums leading-none">
                      {liveBatteryPct}%
                    </span>
                  </div>
                  <span className="text-[13.5px] font-bold tracking-tight text-[#7CE4A6]">
                    Carga rápida 67W
                  </span>
                </div>

                {/* Barra de batería con brillo izquierda a derecha */}
                <div className="relative h-3.5 rounded-full bg-white/15 overflow-hidden border border-[#57DF8E]/30">
                  <div
                    className="relative h-full rounded-full overflow-hidden si-shimmer-sweep transition-all duration-700"
                    style={{
                      width: `${liveBatteryPct}%`,
                      background: 'linear-gradient(90deg, #28B866 0%, #6CE89D 100%)',
                    }}
                  />
                </div>

                <div className="flex items-center justify-between text-[12px] tabular-nums">
                  <span className="font-semibold text-[#7CE4A6]">
                    Cargando · {liveBatteryPct}%
                  </span>
                  <span className="text-white/90 font-semibold">
                    Faltan {liveBatteryMins} min
                  </span>
                </div>
              </div>
            )}

            {/* Estado 2: FULL (anima hasta 100%, confetti de rayos, y texto "Carga completa") */}
            {notification.demoId === 'demo-full' && (
              <div className="space-y-3">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-12 h-12 rounded-[14px] flex items-center justify-center shrink-0 transition-colors duration-500 ${
                      liveBatteryPct >= 100 ? 'si-check-pop' : ''
                    }`}
                    style={{
                      backgroundColor:
                        liveBatteryPct >= 100
                          ? 'rgba(87, 223, 142, 0.24)'
                          : 'rgba(242, 212, 146, 0.2)',
                      color: liveBatteryPct >= 100 ? '#57DF8E' : '#F2D492',
                    }}
                  >
                    <BatteryCharging className="w-6 h-6" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-[16px] font-bold text-white tabular-nums">
                      {liveBatteryPct < 100 ? `Completando ${liveBatteryPct}%` : 'Carga completa'}
                    </div>
                    <div
                      className={`text-[12px] mt-0.5 ${
                        liveBatteryPct >= 100 ? 'text-[#7CE4A6] si-fade-in font-semibold' : 'text-[#C9C2B5]'
                      }`}
                    >
                      {liveBatteryPct >= 100
                        ? '100% · Puedes desconectar el cargador'
                        : 'Finalizando carga...'}
                    </div>
                  </div>
                </div>

                <div className="relative h-3 rounded-full bg-white/15 overflow-hidden border border-white/15">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${liveBatteryPct}%`,
                      backgroundColor: liveBatteryPct >= 100 ? '#57DF8E' : '#F2D492',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Estado 3: UNPLUGGED (rayo se desvanece y % baja lento) */}
            {notification.demoId === 'demo-unplugged' && (
              <div className="space-y-3">
                <div className="flex items-center gap-3.5">
                  <span className="relative w-12 h-12 rounded-[14px] bg-white/10 flex items-center justify-center shrink-0">
                    <Zap className="absolute w-5 h-5 text-[#F2D492] fill-[#F2D492] si-bolt-fadeout" />
                    <FeatureIcon name="unplug" className="w-5 h-5 text-[#F2D492]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[15.5px] font-bold text-white tabular-nums">
                      Uso con batería · {liveBatteryPct}%
                    </div>
                    <div className="text-[12px] text-[#C9C2B5] mt-0.5">
                      Cargador desconectado
                    </div>
                  </div>
                </div>

                <div className="relative h-3 rounded-full bg-white/15 overflow-hidden border border-white/15">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${liveBatteryPct}%`,
                      backgroundColor: accentColor,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Estado 4: LOW BATTERY (roja, vibración suave, "15% - Conecta cargador" parpadeando) */}
            {notification.demoId === 'demo-low' && (
              <div className="space-y-3 si-low-vibrate">
                <div className="flex items-center gap-3.5">
                  <span className={`w-12 h-12 rounded-[14px] bg-[#EF4444]/28 border border-[#EF4444]/55 flex items-center justify-center shrink-0 shadow-lg ${logoMotionClass}`}>
                    <FeatureIcon name="battery-low" className="w-6 h-6 text-[#FF5252] si-blink" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[15.5px] font-bold text-[#FF6B6B] si-blink tabular-nums leading-tight">
                      15% - Conecta cargador
                    </div>
                    <div className="text-[12px] text-[#F5B7B7] mt-0.5">
                      Nivel crítico de batería
                    </div>
                  </div>
                </div>

                <div className="relative h-3 rounded-full bg-white/15 overflow-hidden border border-[#EF4444]/45">
                  <div
                    className="h-full rounded-full bg-[#EF4444] si-blink"
                    style={{ width: '15%' }}
                  />
                </div>
              </div>
            )}

            {/* Estado 5: SAVER (hojita verde con latido) */}
            {notification.demoId === 'demo-saver' && (
              <div className="space-y-3">
                <div className="flex items-center gap-3.5">
                  <span className="w-12 h-12 rounded-[14px] bg-[#57DF8E]/20 border border-[#57DF8E]/35 flex items-center justify-center shrink-0">
                    <span className="si-cover-beat flex">
                      <FeatureIcon name="leaf" className="w-6 h-6 text-[#57DF8E]" />
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[16px] font-bold text-white">
                      Ahorro activado
                    </div>
                    <div className="text-[12px] text-[#7CE4A6] tabular-nums mt-0.5">
                      Batería actual · {liveBatteryPct}%
                    </div>
                  </div>
                </div>

                <div className="relative h-3 rounded-full bg-white/15 overflow-hidden border border-white/15">
                  <div
                    className="h-full rounded-full bg-[#57DF8E] transition-all duration-700"
                    style={{ width: `${liveBatteryPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* 5. WHATSAPP (responder directo desde la isla con teclado + 3 respuestas rápidas + Enviado ✓) */}
        {type === 'message' && notification.demoId === 'demo-whatsapp' && (
          <div className="space-y-3">
            {whatsAppSentText ? (
              <div className="py-4 flex flex-col items-center justify-center text-center gap-2 si-check-pop">
                <span className="w-12 h-12 rounded-full bg-[#25D366] text-[#0A1F11] flex items-center justify-center shadow-lg">
                  <Check className="w-6.5 h-6.5 stroke-[3]" />
                </span>
                <div className="text-[16px] font-bold text-white leading-tight">
                  Enviado ✓
                </div>
                <div className="text-[12px] text-[#C9C2B5] truncate max-w-[260px]">
                  “{whatsAppSentText}”
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-3 pr-7">
                  <div className={`relative shrink-0 ${logoMotionClass}`}>
                    <img
                      src={contactSofia}
                      alt={notification.expandedTitle}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover border border-white/25"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-[#0E1A12]">
                      <AppLogoBadge demoId="demo-whatsapp" size={16} />
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-bold text-white truncate">
                        {notification.expandedTitle.replace(/^WhatsApp\s*·\s*/i, '')}
                      </span>
                      <span className="text-[10.5px] text-[#C9C2B5] tabular-nums shrink-0">
                        {notification.timestamp}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-white/95 leading-snug mt-0.5 min-h-[18px]">
                      {fullMessageText.slice(0, typedLength)}
                      {typedLength < fullMessageText.length && (
                        <span className="inline-block w-[2px] h-3.5 bg-[#25D366] ml-0.5 align-middle si-blink" />
                      )}
                    </p>
                  </div>
                </div>

                {/* Campo "Escribe aquí..." con teclado */}
                <div className="flex items-center gap-1.5">
                  <div className="flex-1 h-[36px] pl-3.5 pr-1.5 rounded-full bg-black/50 border border-white/22 focus-within:border-[#25D366] flex items-center gap-1.5 transition-colors">
                    <input
                      type="text"
                      inputMode="text"
                      enterKeyHint="send"
                      value={whatsAppDraft}
                      placeholder="Escribe aquí..."
                      onFocus={() => onFocusWhatsAppInput?.()}
                      onChange={(e) => onChangeWhatsAppDraft?.(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && whatsAppDraft.trim()) {
                          onSendWhatsAppReply?.(whatsAppDraft.trim());
                        }
                      }}
                      className="flex-1 min-w-0 bg-transparent text-[12.5px] text-white placeholder:text-[#C9C2B5]/70 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => onToggleKeyboard?.()}
                      aria-label={keyboardOpen ? 'Ocultar teclado' : 'Mostrar teclado'}
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                        keyboardOpen
                          ? 'bg-[#25D366]/25 text-[#57DF8E]'
                          : 'text-white/55 hover:text-white'
                      }`}
                    >
                      <Keyboard className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={!whatsAppDraft.trim()}
                    onClick={() => {
                      const clean = whatsAppDraft.trim();
                      if (clean) onSendWhatsAppReply?.(clean);
                    }}
                    aria-label="Enviar mensaje de WhatsApp"
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all ${
                      whatsAppDraft.trim()
                        ? 'bg-[#25D366] text-[#0A1F11] cursor-pointer active:scale-95 shadow-md'
                        : 'bg-white/12 text-white/35 cursor-not-allowed'
                    }`}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>

                {/* 3 respuestas rápidas */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {['Ok 👍', 'Ya voy', 'Te llamo'].map((quick) => (
                    <button
                      key={quick}
                      type="button"
                      onClick={() => onSendWhatsAppReply?.(quick)}
                      className="h-[29px] px-3 rounded-full bg-white/12 hover:bg-[#25D366]/28 border border-white/18 hover:border-[#25D366]/60 text-[11.5px] font-semibold text-white cursor-pointer active:scale-95 transition-all"
                    >
                      {quick}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* 5b. Otros mensajes (Instagram, Gmail, TikTok) */}
        {type === 'message' && notification.demoId !== 'demo-whatsapp' && (
          <div className="space-y-3">
            <div className="flex items-start gap-3 pr-7">
              <div className={`shrink-0 ${logoMotionClass}`}>
                <AppLogoBadge
                  demoId={notification.demoId}
                  icon={notification.icon}
                  accentColor={notification.accentColor}
                  size={40}
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-bold text-white truncate">
                    {notification.expandedTitle}
                  </span>
                  <span className="text-[10.5px] text-[#C9C2B5] tabular-nums shrink-0">
                    {notification.timestamp}
                  </span>
                </div>
                <p className="text-[12.5px] text-white/90 leading-snug mt-0.5 min-h-[18px]">
                  {fullMessageText.slice(0, typedLength)}
                  {typedLength < fullMessageText.length && (
                    <span className="inline-block w-[2px] h-3.5 bg-[#F2D492] ml-0.5 align-middle si-blink" />
                  )}
                </p>
              </div>
            </div>

            {replyOpen ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  autoFocus
                  value={replyDraft}
                  placeholder="Escribe una respuesta..."
                  onChange={(e) => setReplyDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendReply();
                  }}
                  className="flex-1 h-[34px] px-3.5 rounded-full bg-black/45 border border-white/25 text-[12px] text-white placeholder:text-[#C9C2B5]/70 outline-none focus:border-[#F2D492]"
                />
                <button
                  type="button"
                  onClick={handleSendReply}
                  aria-label="Enviar"
                  className="w-8.5 h-8.5 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
                  style={{ backgroundColor: accentColor, color: '#1C1812' }}
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => setReplyOpen(true)}
                  className="h-[32px] px-4 rounded-full inline-flex items-center gap-1.5 text-[12px] font-bold cursor-pointer"
                  style={{ backgroundColor: accentColor, color: '#1C1812' }}
                >
                  <Reply className="w-3.5 h-3.5" />
                  <span>Responder</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 6a. CONTROL DE AUDÍFONOS BLUETOOTH (Izq 80%, Der 75%, Caja 60% + Cancelación / Transparente) */}
        {notification.demoId === 'demo-headphones' && (
          <div
            key={`hp-buzz-${modeBuzzKey}`}
            className={`space-y-3.5 ${modeBuzzKey > 0 ? 'si-unlock-shake' : ''}`}
          >
            {/* Cabecera con icono real y botón Desconectar */}
            <div className="flex items-center justify-between gap-2 pr-7">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                  <CompactEarbudIcon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-bold text-white leading-tight truncate">
                    Audífonos conectados
                  </div>
                  <div className="text-[10.5px] font-semibold text-[#7BE0A0] leading-tight mt-0.5">
                    {headphonesMode === 'anc' ? 'Cancelación de ruido' : 'Modo Transparente'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onDisconnectHeadphones?.()}
                className="h-[24px] px-2.5 rounded-full bg-white/10 hover:bg-[#E54D4D]/28 border border-white/15 hover:border-[#E54D4D]/55 text-[10.5px] font-semibold text-white/85 hover:text-[#FFD1D1] shrink-0 cursor-pointer transition-colors"
              >
                Desconectar
              </button>
            </div>

            {/* 3 columnas con iconos reales: Izq 80%, Der 75%, Caja 60% */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Izq', pct: headphonesLeftPct, icon: <LeftEarbudIcon className="w-7 h-8" />, color: '#57DF8E' },
                { label: 'Der', pct: headphonesRightPct, icon: <RightEarbudIcon className="w-7 h-8" />, color: '#57DF8E' },
                { label: 'Caja', pct: headphonesCasePct, icon: <ChargingCaseIcon className="w-8 h-8" />, color: '#F2D492' },
              ].map((part) => (
                <div
                  key={part.label}
                  className="rounded-[16px] bg-white/7 border border-white/12 px-2 py-2.5 flex flex-col items-center gap-1.5"
                >
                  <div className="h-[34px] flex items-center justify-center">
                    {part.icon}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-[11px] font-medium text-[#C9C2B5]">
                      {part.label}
                    </span>
                    <span className="text-[12.5px] font-bold text-white tabular-nums">
                      {part.pct}%
                    </span>
                  </div>
                  <div className="w-full h-[5px] rounded-full bg-white/14 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${part.pct}%`,
                        backgroundColor: part.color,
                        boxShadow: `0 0 8px ${part.color}66`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* 2 botones grandes: Cancelación de ruido y Transparente */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setModeBuzzKey((k) => k + 1);
                  onChangeHeadphonesMode?.('anc');
                }}
                className={`h-[42px] px-2.5 rounded-[14px] flex items-center justify-center gap-1.5 text-[11.5px] font-bold cursor-pointer active:scale-95 transition-all border ${
                  headphonesMode === 'anc'
                    ? 'text-[#14120E] border-white/40 shadow-md'
                    : 'bg-white/8 hover:bg-white/14 text-white/90 border-white/14'
                }`}
                style={
                  headphonesMode === 'anc'
                    ? { backgroundColor: accentColor }
                    : undefined
                }
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="leading-tight truncate">Cancelación de ruido</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setModeBuzzKey((k) => k + 1);
                  onChangeHeadphonesMode?.('transparent');
                }}
                className={`h-[42px] px-2.5 rounded-[14px] flex items-center justify-center gap-1.5 text-[11.5px] font-bold cursor-pointer active:scale-95 transition-all border ${
                  headphonesMode === 'transparent'
                    ? 'text-[#14120E] border-white/40 shadow-md'
                    : 'bg-white/8 hover:bg-white/14 text-white/90 border-white/14'
                }`}
                style={
                  headphonesMode === 'transparent'
                    ? { backgroundColor: accentColor }
                    : undefined
                }
              >
                <Ear className="w-4 h-4 shrink-0" />
                <span className="leading-tight truncate">Transparente</span>
              </button>
            </div>
          </div>
        )}

        {/* 6a2. TRANSFERENCIA DE ARCHIVOS BLUETOOTH / NEARBY SHARE (Juan -> Foto con 0% -> 50% -> 100%) */}
        {notification.demoId === 'demo-nearby-share' && (
          <div className="space-y-3">
            {/* Cabecera: foto de Juan + título + estado */}
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                {nearbyPhase !== 'received' && (
                  <span className="absolute inset-0 rounded-full border-2 border-[#38B86B]/70 si-conn-wave" />
                )}
                <img
                  src={contactJuan}
                  alt="Juan"
                  className="relative w-11 h-11 rounded-full object-cover border-2 border-[#57DF8E]/80"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#1C2E24] border border-[#57DF8E] flex items-center justify-center">
                  <Share2 className="w-2.5 h-2.5 text-[#57DF8E]" />
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-bold text-white leading-tight">
                  {nearbyPhase === 'received' ? (
                    <span className="inline-flex items-center gap-1.5 text-[#7BE0A0] si-check-pop">
                      Archivo recibido <span aria-hidden="true">✅</span>
                    </span>
                  ) : nearbyPhase === 'downloading' ? (
                    'Recibiendo foto de Juan...'
                  ) : (
                    'Juan te está enviando una foto'
                  )}
                </div>
                <div className="text-[11px] text-[#C9C2B5] mt-0.5 truncate">
                  {nearbyPhase === 'received'
                    ? 'IMG_CAJAMARCA.jpg · 4.2 MB guardada'
                    : 'Bluetooth / Nearby Share · 4.2 MB'}
                </div>
              </div>
            </div>

            {/* Miniatura de la foto + detalles */}
            <div className="flex items-center gap-3 rounded-[16px] bg-white/7 border border-white/12 p-2">
              <img
                src={sharedPhotoCajamarca}
                alt="Miniatura de foto enviada por Juan"
                className="w-[74px] h-[56px] rounded-[11px] object-cover shrink-0 border border-white/18 shadow-md"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-[12.5px] font-semibold text-white truncate">
                  IMG_CAJAMARCA.jpg
                </div>
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span className="text-[#C9C2B5]">
                    {((nearbyPct / 100) * 4.2).toFixed(1)} MB / 4.2 MB
                  </span>
                  <span
                    className={`font-bold ${
                      nearbyPhase === 'received' ? 'text-[#57DF8E]' : 'text-white'
                    }`}
                  >
                    {nearbyPct}%
                  </span>
                </div>
                {/* Barra de progreso en vivo: 0% -> 50% -> 100% */}
                <div className="h-[7px] w-full rounded-full bg-white/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      nearbyPhase === 'downloading' ? 'si-progress-stripes' : ''
                    }`}
                    style={{
                      width: `${nearbyPct}%`,
                      backgroundColor:
                        nearbyPhase === 'received' ? '#57DF8E' : '#38B86B',
                      boxShadow:
                        nearbyPct > 0 ? '0 0 10px rgba(87, 223, 142, 0.5)' : 'none',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Botones según estado (click fuera NO cancela) */}
            {nearbyPhase === 'incoming' && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onRejectNearby?.()}
                  className="h-[40px] rounded-full bg-[#E54D4D] hover:bg-[#EE5E5E] text-white text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all shadow-md"
                >
                  <X className="w-4 h-4" strokeWidth={2.6} />
                  <span>Rechazar</span>
                </button>

                <button
                  type="button"
                  onClick={() => onAcceptNearby?.()}
                  className="h-[40px] rounded-full bg-[#25D366] hover:bg-[#34E074] text-[#072010] text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all shadow-md"
                >
                  <Check className="w-4 h-4" strokeWidth={2.8} />
                  <span>Aceptar</span>
                </button>
              </div>
            )}

            {nearbyPhase === 'downloading' && (
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[11.5px] font-medium text-[#7BE0A0] si-blink">
                  Descargando... no salgas
                </span>
                <button
                  type="button"
                  onClick={() => onRejectNearby?.()}
                  className="h-[32px] px-4 rounded-full bg-[#E54D4D]/22 hover:bg-[#E54D4D]/35 border border-[#E54D4D]/55 text-[#FFD1D1] text-[12px] font-bold cursor-pointer active:scale-95 transition-all"
                >
                  Cancelar
                </button>
              </div>
            )}

            {nearbyPhase === 'received' && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onRejectNearby?.()}
                  className="h-[40px] rounded-full bg-white/12 hover:bg-white/20 text-white text-[13px] font-semibold cursor-pointer active:scale-95 transition-all"
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  onClick={() => onOpenNearbyFile?.()}
                  className="h-[40px] rounded-full bg-[#25D366] hover:bg-[#34E074] text-[#072010] text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all shadow-md"
                >
                  <ExternalLink className="w-4 h-4" strokeWidth={2.4} />
                  <span>Abrir</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 6b. WI-FI / BLUETOOTH / VPN / CONECTIVIDAD */}
        {type === 'connectivity' &&
          notification.demoId !== 'demo-headphones' &&
          notification.demoId !== 'demo-nearby-share' && (
          <div className="flex items-center gap-4 pr-7 py-1">
            <div className={`relative w-12 h-12 shrink-0 flex items-center justify-center ${logoMotionClass}`}>
              <span
                className="absolute inset-0 rounded-full border-2 si-conn-wave"
                style={{ borderColor: notification.accentColor }}
              />
              <span
                className="absolute inset-0 rounded-full border si-conn-wave"
                style={{ borderColor: notification.accentColor, animationDelay: '0.55s' }}
              />
              <span
                className="relative w-10 h-10 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: `${notification.accentColor}26`,
                  color: notification.accentColor,
                }}
              >
                <FeatureIcon name={notification.icon} className="w-5 h-5" />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-bold text-white truncate">
                {notification.expandedTitle}
              </div>
              <div
                className="text-[12px] font-semibold si-fade-in mt-0.5"
                style={{ color: notification.accentColor }}
              >
                Conectado · {notification.subtitle}
              </div>
            </div>
          </div>
        )}

        {/* 7. TEMPORIZADOR / CRONÓMETRO */}
        {type === 'timer' && notification.demoId === 'demo-stopwatch' && (() => {
          const totalSec = Math.floor(stopwatchMs / 1000);
          const mins = Math.floor(totalSec / 60);
          const secs = totalSec % 60;
          const centis = Math.floor((stopwatchMs % 1000) / 10);
          const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
          return (
            <div className="space-y-3 pr-5">
              <div className="flex items-center gap-4">
                <div className={`w-[56px] h-[56px] shrink-0 flex items-center justify-center ${logoMotionClass}`}>
                  <AnimatedStopwatchIcon
                    running={stopwatchRunning && !isClosing}
                    accentColor={accentColor}
                    className="w-[54px] h-[54px]"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-medium text-[#C9C2B5]">
                    {stopwatchRunning ? 'Cronómetro corriendo' : 'Cronómetro en pausa'}
                  </div>
                  <div className="text-[28px] font-bold tabular-nums leading-tight text-white mt-0.5">
                    {formatted}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setStopwatchRunning((r) => !r)}
                  className="h-[34px] px-4 rounded-full inline-flex items-center gap-1.5 text-[12px] font-bold cursor-pointer active:scale-95 transition-transform"
                  style={{ backgroundColor: accentColor, color: '#1C1812' }}
                >
                  {stopwatchRunning ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" />
                      <span>Pausa</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Play</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStopwatchRunning(false);
                    setStopwatchMs(0);
                  }}
                  className="h-[34px] px-3.5 rounded-full bg-white/12 hover:bg-white/20 text-[12px] font-semibold text-white cursor-pointer transition-colors"
                >
                  Reiniciar
                </button>
              </div>
            </div>
          );
        })()}

        {type === 'timer' && notification.demoId !== 'demo-stopwatch' && (() => {
          const isUrgent = !timerFinished && timerRemainingSec <= 10;
          const remainingFrac = Math.max(0, Math.min(1, timerRemainingSec / Math.max(1, timerTotalSec)));
          const ringStroke = timerFinished
            ? '#FFA84C'
            : isUrgent
            ? '#FF5252'
            : accentColor;
          return (
            <div className={`space-y-3 pr-5 ${timerFinished ? 'si-low-vibrate' : ''}`}>
              <div className="flex items-center gap-4">
                <div className={`relative w-[58px] h-[58px] shrink-0 flex items-center justify-center ${logoMotionClass}`}>
                  <svg width="58" height="58" className="-rotate-90">
                    <circle
                      cx="29"
                      cy="29"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.16)"
                      strokeWidth="4"
                    />
                    <circle
                      cx="29"
                      cy="29"
                      r={ringRadius}
                      fill="none"
                      stroke={ringStroke}
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringCircumference * (1 - remainingFrac)}
                      className={`transition-all duration-700 ${isUrgent ? 'si-blink' : ''}`}
                    />
                  </svg>
                  <span className="absolute flex items-center justify-center">
                    <AnimatedHourglassIcon
                      progress={remainingFrac}
                      isUrgent={isUrgent}
                      isFinished={timerFinished}
                      paused={timerPaused}
                      className="w-[24px] h-[24px]"
                    />
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-medium text-[#C9C2B5]">
                    {timerFinished
                      ? 'Temporizador finalizado'
                      : isUrgent
                      ? '¡Últimos segundos!'
                      : notification.expandedTitle}
                  </div>
                  <div
                    className={`text-[28px] font-bold tabular-nums leading-tight mt-0.5 ${
                      timerFinished
                        ? 'text-[#F2D492] si-blink'
                        : isUrgent
                        ? 'text-[#FF6B6B] si-blink'
                        : 'text-white'
                    }`}
                  >
                    {timerFinished ? '¡Tiempo!' : formatMMSS(timerRemainingSec)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                {!timerFinished && (
                  <>
                    <button
                      type="button"
                      onClick={() => onToggleTimerPause?.()}
                      className="h-[32px] px-3.5 rounded-full bg-white/12 hover:bg-white/20 text-[12px] font-semibold text-white cursor-pointer transition-colors"
                    >
                      {timerPaused ? 'Reanudar' : 'Pausar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onTestTimerFinish?.()}
                      className="h-[32px] px-3 rounded-full bg-white/10 hover:bg-white/18 text-[11.5px] font-semibold text-[#C9C2B5] hover:text-white cursor-pointer transition-colors"
                    >
                      Probar 0:03
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => onStopTimer?.()}
                  className="h-[32px] px-4 rounded-full text-[12px] font-bold cursor-pointer active:scale-95 transition-transform ml-auto"
                  style={{ backgroundColor: accentColor, color: '#1C1812' }}
                >
                  Apagar
                </button>
              </div>
            </div>
          );
        })()}

        {/* 8. GRABACIÓN (pantalla, audio, nota de voz) */}
        {type === 'recording' && (
          <div className="flex items-center gap-3.5 pr-7 py-1">
            <span className={`w-11 h-11 rounded-full bg-[#EB4C4C]/22 border border-[#EB4C4C]/45 flex items-center justify-center shrink-0 ${logoMotionClass}`}>
              <span className="w-3.5 h-3.5 rounded-full bg-[#FF4D4D] si-blink" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="text-[14.5px] font-bold text-white truncate">
                {notification.expandedTitle}
              </div>
              <div className="text-[12px] text-[#C9C2B5] truncate mt-0.5">
                {notification.expandedSubtitle}
              </div>
            </div>

            <span className="text-[19px] font-bold text-[#FF6B6B] tabular-nums shrink-0">
              {formatMMSS(recSec)}
            </span>
          </div>
        )}

        {/* 9a. LINTERNA ANIMADA */}
        {type === 'general' && notification.demoId === 'demo-flashlight' && (
          <div className="space-y-3 pr-5">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onToggleFlashlight?.()}
                aria-label={flashlightOn ? 'Apagar linterna' : 'Encender linterna'}
                className={`w-[58px] h-[58px] rounded-[18px] flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-all ${logoMotionClass}`}
                style={{
                  backgroundColor: flashlightOn
                    ? 'rgba(255, 224, 102, 0.16)'
                    : 'rgba(255, 255, 255, 0.07)',
                  border: flashlightOn
                    ? '1px solid rgba(255, 224, 102, 0.5)'
                    : '0.5px solid rgba(255, 255, 255, 0.14)',
                }}
              >
                <AnimatedFlashlightIcon
                  on={flashlightOn}
                  flashKey={flashlightFlashKey}
                  className="w-11 h-11"
                />
              </button>

              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-bold text-white">
                  {flashlightOn ? 'Linterna encendida' : 'Linterna apagada'}
                </div>
                <div
                  className="text-[12px] font-medium mt-0.5"
                  style={{ color: flashlightOn ? '#FFE066' : '#9CA3AF' }}
                >
                  {flashlightOn ? 'Rayos activos · Destello listo' : 'Toca el botón para prender'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleFlashlight?.()}
              className="w-full h-[38px] rounded-full text-[13px] font-bold cursor-pointer active:scale-[0.98] transition-all"
              style={{
                backgroundColor: flashlightOn ? '#FFE066' : 'rgba(255,255,255,0.14)',
                color: flashlightOn ? '#1C1812' : '#FFFFFF',
                boxShadow: flashlightOn ? '0 0 18px rgba(255, 224, 102, 0.35)' : 'none',
              }}
            >
              {flashlightOn ? 'Apagar linterna' : 'Prender linterna'}
            </button>
          </div>
        )}

        {/* 9b. CLIMA ANIMADO (Sol girando, Nube flotando, Lluvia cayendo, conteo 0° -> 24°) */}
        {type === 'general' && notification.demoId === 'demo-weather' && (
          <div className="space-y-3 pr-5">
            <div className="flex items-center gap-4">
              <div
                key={`wx-${weatherCondition}`}
                className={`w-[58px] h-[58px] shrink-0 flex items-center justify-center ${logoMotionClass}`}
              >
                <AnimatedWeatherIcon
                  condition={weatherCondition}
                  className="w-[54px] h-[54px]"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span
                    className="text-[32px] font-bold tabular-nums leading-none"
                    style={{
                      color:
                        weatherCondition === 'sun'
                          ? '#FFE066'
                          : weatherCondition === 'rain'
                          ? '#7CC4FA'
                          : '#FFFFFF',
                    }}
                  >
                    {animatedTemp}°
                  </span>
                  <span className="text-[14px] font-bold text-white truncate">
                    Cajamarca
                  </span>
                </div>
                <div className="text-[12px] text-[#C9C2B5] mt-1">
                  {weatherCondition === 'sun'
                    ? 'Mañana despejada · Sol radiante'
                    : weatherCondition === 'cloud'
                    ? 'Parcialmente nublado · Viento suave'
                    : 'Lluvia ligera · Lleva paraguas'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'sun', label: 'Sol', emoji: '☀️' },
                  { id: 'cloud', label: 'Nube', emoji: '☁️' },
                  { id: 'rain', label: 'Lluvia', emoji: '🌧️' },
                ] as const
              ).map((item) => {
                const active = weatherCondition === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setWeatherCondition(item.id)}
                    className={`h-[32px] rounded-full text-[11.5px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-all border ${
                      active
                        ? 'bg-white/22 text-white border-white/40'
                        : 'bg-white/7 hover:bg-white/14 text-[#C9C2B5] border-white/10'
                    }`}
                  >
                    <span aria-hidden="true">{item.emoji}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 9c. GENERAL (Maps, YouTube, Gmail, Face ID, etc.) con logo real pop-in/out */}
        {type === 'general' &&
          notification.demoId !== 'demo-flashlight' &&
          notification.demoId !== 'demo-weather' && (
          <div className="flex items-center gap-3.5 pr-7 py-0.5">
            <div className={`shrink-0 ${logoMotionClass}`}>
              <AppLogoBadge
                demoId={notification.demoId}
                icon={notification.icon}
                accentColor={notification.accentColor}
                size={42}
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[14.5px] font-bold text-white truncate">
                  {notification.expandedTitle}
                </span>
                <span className="text-[10.5px] text-[#C9C2B5] tabular-nums shrink-0">
                  {notification.timestamp}
                </span>
              </div>
              <div className="text-[12px] text-[#C9C2B5] leading-snug mt-0.5">
                {notification.expandedSubtitle}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
