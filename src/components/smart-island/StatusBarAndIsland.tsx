import { useEffect, useRef, useState } from 'react';
import { Flashlight, Lock, Mic, Pause, Play, Video, Volume1, Volume2, VolumeX, X, Zap } from 'lucide-react';
import userProfileAvatar from '../../assets/images/user_profile_avatar_1797906902107.jpg';
import type {
  AnimationSpeed,
  IslandNotification,
  IslandSettingsState,
} from '../../types/smartIsland';
import { MUSIC_TRACKS } from '../../data/musicTracks';
import { AppLogoBadge } from './AppLogoBadge';
import { CompactEarbudIcon } from './EarbudIcons';
import { FloatingNotificationWindow } from './FloatingNotificationWindow';
import { VoiceAssistantPanel, type VoiceAction } from './VoiceAssistantPanel';
import { WhatsAppKeyboard } from './WhatsAppKeyboard';

interface StatusBarAndIslandProps {
  settings: IslandSettingsState;
  notifications: IslandNotification[];
  capsuleNotification: IslandNotification | null;
  queueOpenIndex: number | null;
  isClosingWindow?: boolean;
  musicPlaying: boolean;
  musicTrackIndex: number;
  musicSec: number;
  musicVolume: number;
  volumeOpen: boolean;
  liveBatteryPct: number;
  liveBatteryMins: number;
  timerActive: boolean;
  timerPaused: boolean;
  timerTotalSec: number;
  timerRemainingSec: number;
  timerFinished: boolean;
  flashlightOn: boolean;
  flashlightFlashKey: number;
  screenRecording: boolean;
  screenRecSec: number;
  unlockState?: 'idle' | 'success' | 'fail';
  voiceOpen?: boolean;
  onOpenVoiceAssistant: () => void;
  onCloseVoiceAssistant: () => void;
  onVoiceAction: (action: VoiceAction) => void;
  headphonesConnected?: boolean;
  headphonesDisconnectedToast?: boolean;
  headphonesMode?: 'anc' | 'transparent';
  headphonesLowestPct?: number;
  onChangeHeadphonesMode?: (mode: 'anc' | 'transparent') => void;
  onDisconnectHeadphones?: () => void;
  nearbyPhase?: 'incoming' | 'downloading' | 'received';
  nearbyPct?: number;
  onAcceptNearby?: () => void;
  onRejectNearby?: () => void;
  onOpenNearbyFile?: () => void;
  onToggleFlashlight: () => void;
  onToggleScreenRecording: () => void;
  onToggleTimerPause: () => void;
  onStopTimer: () => void;
  onTestTimerFinish: () => void;
  onToggleMusicPlaying: () => void;
  onChangeMusicTrack: (index: number) => void;
  onSeekMusicSec: (sec: number) => void;
  onChangeVolume: (vol: number) => void;
  onOpenVolumeControl: () => void;
  onCloseVolumeControl: () => void;
  onOpenMusicWindow: () => void;
  onCycleQueue: () => void;
  onOpenUnreadById: (id: string) => void;
  onCloseWindow: () => void;
  onDismissNotification: (id: string) => void;
  onReplyNotification: (id: string, text: string) => void;
  accentColor: string;
}

const SPEED_TIMING: Record<AnimationSpeed, { duration: string; easing: string }> = {
  relajado: { duration: '520ms', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  normal: { duration: '310ms', easing: 'cubic-bezier(0.2, 0.85, 0.25, 1)' },
  snappy: { duration: '175ms', easing: 'cubic-bezier(0.32, 0.72, 0, 1)' },
};

const COMPACT_BAR_SPECS = [
  { height: 10, delay: '0s', color: '#FFFFFF' },
  { height: 16, delay: '0.18s', color: '#F2D492' },
  { height: 13, delay: '0.32s', color: '#FFFFFF' },
  { height: 8, delay: '0.12s', color: '#F2D492' },
];

export function StatusBarAndIsland({
  settings,
  notifications,
  capsuleNotification,
  queueOpenIndex,
  isClosingWindow = false,
  musicPlaying,
  musicTrackIndex,
  musicSec,
  musicVolume,
  volumeOpen,
  liveBatteryPct,
  liveBatteryMins,
  timerActive,
  timerPaused,
  timerTotalSec,
  timerRemainingSec,
  timerFinished,
  flashlightOn,
  flashlightFlashKey,
  screenRecording,
  screenRecSec,
  unlockState = 'idle',
  voiceOpen = false,
  onOpenVoiceAssistant,
  onCloseVoiceAssistant,
  onVoiceAction,
  headphonesConnected = false,
  headphonesDisconnectedToast = false,
  headphonesMode = 'anc',
  headphonesLowestPct = 75,
  onChangeHeadphonesMode,
  onDisconnectHeadphones,
  nearbyPhase = 'incoming',
  nearbyPct = 0,
  onAcceptNearby,
  onRejectNearby,
  onOpenNearbyFile,
  onToggleFlashlight,
  onToggleScreenRecording,
  onToggleTimerPause,
  onStopTimer,
  onTestTimerFinish,
  onToggleMusicPlaying,
  onChangeMusicTrack,
  onSeekMusicSec,
  onChangeVolume,
  onOpenVolumeControl,
  onCloseVolumeControl,
  onOpenMusicWindow,
  onCycleQueue,
  onOpenUnreadById,
  onCloseWindow,
  onDismissNotification,
  onReplyNotification,
  accentColor,
}: StatusBarAndIslandProps) {
  const isNotch = settings.styleMode === 'iphone-notch';
  const timing = SPEED_TIMING[settings.animationSpeed];
  const isGameMode = settings.generalSettings.gameMode;
  const isDndMode = settings.generalSettings.doNotDisturb;

  // Notificaciones SIN LEER (solo estas aparecen en el círculo con sus logos reales)
  const unreadNotifications = notifications.filter((n) => !n.read);

  // Rotación cada 2 segundos entre apps sin leer cuando hay varias
  const [logoCycleIndex, setLogoCycleIndex] = useState(0);
  // Animación de salida suave cuando ya no quedan notificaciones sin leer
  const [circleMounted, setCircleMounted] = useState(false);
  const [circleExiting, setCircleExiting] = useState(false);

  useEffect(() => {
    if (unreadNotifications.length > 0 && settings.enabled && !isGameMode) {
      setCircleExiting(false);
      setCircleMounted(true);
    } else if (circleMounted) {
      setCircleExiting(true);
      const t = window.setTimeout(() => {
        setCircleMounted(false);
        setCircleExiting(false);
      }, 240);
      return () => window.clearTimeout(t);
    }
  }, [unreadNotifications.length, settings.enabled, circleMounted, isGameMode]);

  useEffect(() => {
    if (unreadNotifications.length <= 1) {
      setLogoCycleIndex(0);
      return;
    }
    const id = window.setInterval(() => {
      setLogoCycleIndex((prev) => (prev + 1) % unreadNotifications.length);
    }, 2000);
    return () => window.clearInterval(id);
  }, [unreadNotifications.length]);

  const activeUnread =
    unreadNotifications.length > 0
      ? unreadNotifications[logoCycleIndex % unreadNotifications.length]
      : null;

  const lastLogosRef = useRef<IslandNotification[]>([]);
  const lastActiveUnreadRef = useRef<IslandNotification | null>(null);
  if (unreadNotifications.length > 0) {
    lastLogosRef.current = unreadNotifications.slice(0, 3);
    lastActiveUnreadRef.current = activeUnread;
  }

  // La notificación mostrada en la ventana abierta y en la cápsula son EXACTAMENTE la misma
  const activeQueueNotif =
    settings.enabled &&
    !isDndMode &&
    queueOpenIndex !== null &&
    queueOpenIndex >= 0 &&
    queueOpenIndex < notifications.length
      ? notifications[queueOpenIndex]
      : null;

  const displayedInCapsule =
    settings.enabled && !isGameMode && !isDndMode
      ? activeQueueNotif ?? capsuleNotification
      : null;

  const showingCapsuleContent = Boolean(displayedInCapsule);
  const isCompactMusic = Boolean(displayedInCapsule && displayedInCapsule.kind === 'music');
  const isRecordingCapsule = Boolean(
    displayedInCapsule && displayedInCapsule.demoId === 'demo-screen-rec' && screenRecording
  );
  const isWeatherCapsule = Boolean(displayedInCapsule && displayedInCapsule.demoId === 'demo-weather');
  const isTimerCapsule = Boolean(
    displayedInCapsule && displayedInCapsule.demoId === 'demo-timer' && timerActive
  );
  const isTimerDoneCapsule = Boolean(isTimerCapsule && timerFinished);
  const isFastChargeCapsule = Boolean(displayedInCapsule && displayedInCapsule.demoId === 'demo-plugged');
  const isFullChargeCapsule = Boolean(displayedInCapsule && displayedInCapsule.demoId === 'demo-full');
  const isLowBatteryCapsule = Boolean(displayedInCapsule && displayedInCapsule.demoId === 'demo-low');

  const isUnlockSuccess = unlockState === 'success';
  const isUnlockFail = unlockState === 'fail';
  const isUnlockActive = isUnlockSuccess || isUnlockFail;
  const isVoiceActive = Boolean(voiceOpen && !isUnlockActive);
  const isHeadphonesDisconnectedCapsule = Boolean(
    headphonesDisconnectedToast && !isUnlockActive && !isVoiceActive && !isGameMode
  );
  const isHeadphonesCapsule = Boolean(
    displayedInCapsule &&
      displayedInCapsule.demoId === 'demo-headphones' &&
      headphonesConnected &&
      !isHeadphonesDisconnectedCapsule
  );
  const isNearbyCapsule = Boolean(
    displayedInCapsule && displayedInCapsule.demoId === 'demo-nearby-share'
  );
  const isNearbyOpen = Boolean(
    activeQueueNotif && activeQueueNotif.demoId === 'demo-nearby-share'
  );

  const compactWidth = settings.islandWidthPx;
  const compactHeight = 37;
  const islandHeight = isUnlockSuccess ? 44 : compactHeight;

  const islandWidth = isUnlockSuccess
    ? Math.max(compactWidth + 82, 208)
    : isUnlockFail
    ? Math.max(compactWidth + 68, 194)
    : isVoiceActive
    ? Math.max(compactWidth + 92, 218)
    : isHeadphonesDisconnectedCapsule
    ? Math.max(compactWidth + 24, 150)
    : isHeadphonesCapsule
    ? Math.max(compactWidth + 10, 136)
    : isCompactMusic
    ? compactWidth
    : isRecordingCapsule
    ? Math.max(compactWidth + 14, 140)
    : isWeatherCapsule
    ? Math.max(compactWidth + 112, 238)
    : isTimerDoneCapsule
    ? Math.max(compactWidth + 92, 218)
    : isFastChargeCapsule
    ? Math.max(compactWidth + 110, 236)
    : isLowBatteryCapsule
    ? Math.max(compactWidth + 114, 240)
    : isFullChargeCapsule
    ? Math.max(compactWidth + 86, 212)
    : isTimerCapsule
    ? Math.max(compactWidth + 24, 150)
    : showingCapsuleContent
    ? Math.max(compactWidth + 46, 172)
    : compactWidth;

  const formatTimerMMSS = (s: number) => {
    const m = Math.floor(s / 60);
    const rem = Math.max(0, Math.floor(s % 60));
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };
  const compactRingR = 9;
  const compactRingC = 2 * Math.PI * compactRingR;
  const compactRingOffset =
    compactRingC * (1 - Math.max(0, Math.min(1, timerRemainingSec / Math.max(1, timerTotalSec))));

  const islandTop = settings.islandOffsetY;
  const islandX = settings.islandOffsetX;
  const borderRadius = isUnlockSuccess && !isNotch
    ? '20px 20px 28px 28px'
    : isNotch
    ? '0 0 20px 20px'
    : '999px';

  const shadowCss = isUnlockSuccess
    ? '0 0 0 1px rgba(158, 224, 184, 0.42), 0 12px 26px rgba(0, 0, 0, 0.68)'
    : isVoiceActive
    ? '0 0 0 1.2px rgba(124, 196, 250, 0.58), 0 0 24px rgba(124, 196, 250, 0.28), 0 12px 26px rgba(0, 0, 0, 0.68)'
    : settings.shadowEnabled
    ? `0 ${showingCapsuleContent ? 12 : 6}px ${showingCapsuleContent ? 26 : 16}px rgba(0, 0, 0, ${(
        (settings.shadowStrength / 100) *
        0.72
      ).toFixed(2)})`
    : 'none';

  const visibleLogos =
    unreadNotifications.length > 0
      ? unreadNotifications.slice(0, 3)
      : lastLogosRef.current;
  const displayedUnread = activeUnread ?? lastActiveUnreadRef.current;
  const circleLeftOffset = Math.round(islandWidth / 2) + islandX + 8;
  const currentTrack = MUSIC_TRACKS[musicTrackIndex] ?? MUSIC_TRACKS[0];

  // Estado de respuesta rápida de WhatsApp + teclado virtual integrado
  const [whatsAppDraft, setWhatsAppDraft] = useState('');
  const [whatsAppSentText, setWhatsAppSentText] = useState<string | null>(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  const isWhatsAppOpen = Boolean(activeQueueNotif && activeQueueNotif.demoId === 'demo-whatsapp');

  useEffect(() => {
    setWhatsAppDraft('');
    setWhatsAppSentText(null);
    setKeyboardOpen(false);
  }, [activeQueueNotif?.id]);

  const handleSendWhatsAppReply = (text: string) => {
    if (!activeQueueNotif) return;
    const clean = text.trim();
    if (!clean) return;
    setKeyboardOpen(false);
    setWhatsAppDraft('');
    setWhatsAppSentText(clean);
    onReplyNotification(activeQueueNotif.id, clean);
  };

  // Control de pulsación larga: 1s abre el asistente de voz; 420–999ms al soltar abre Acceso rápido
  const holdTimerRef = useRef<number | null>(null);
  const pointerDownAtRef = useRef<number | null>(null);
  const longPressFiredRef = useRef(false);
  const lastNonZeroVolumeRef = useRef(musicVolume > 0 ? musicVolume : 70);
  const [isHoldingCapsule, setIsHoldingCapsule] = useState(false);

  if (musicVolume > 0) {
    lastNonZeroVolumeRef.current = musicVolume;
  }

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    pointerDownAtRef.current = null;
    setIsHoldingCapsule(false);
  };

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
    };
  }, []);

  const handleCapsulePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!settings.enabled || isGameMode || isUnlockActive || isVoiceActive) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    longPressFiredRef.current = false;
    pointerDownAtRef.current = Date.now();
    setIsHoldingCapsule(true);

    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
    }

    holdTimerRef.current = window.setTimeout(() => {
      longPressFiredRef.current = true;
      pointerDownAtRef.current = null;
      setIsHoldingCapsule(false);
      holdTimerRef.current = null;
      if (settings.generalSettings.vibration) {
        try {
          navigator.vibrate?.([22, 36, 22]);
        } catch {
          // Navegador sin vibración háptica
        }
      }
      onOpenVoiceAssistant();
    }, 1000);
  };

  const handleCapsulePointerUp = () => {
    const downAt = pointerDownAtRef.current;
    const elapsed = downAt !== null ? Date.now() - downAt : 0;
    const voiceFired = longPressFiredRef.current;
    clearHoldTimer();

    if (!voiceFired && downAt !== null && elapsed >= 420 && elapsed < 1000) {
      longPressFiredRef.current = true;
      if (settings.generalSettings.vibration) {
        try {
          navigator.vibrate?.(18);
        } catch {
          // Navegador sin vibración háptica
        }
      }
      onOpenVolumeControl();
    }
  };

  const handleCapsuleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (longPressFiredRef.current) {
      longPressFiredRef.current = false;
      return;
    }
    if (!settings.enabled || isUnlockActive) return;

    if (isNearbyOpen) {
      return;
    }

    if (isVoiceActive) {
      onCloseVoiceAssistant();
      return;
    }

    if (volumeOpen) {
      onCloseVolumeControl();
      return;
    }

    if (isCompactMusic && !activeQueueNotif) {
      onOpenMusicWindow();
      return;
    }

    if (isHeadphonesCapsule && displayedInCapsule && !activeQueueNotif) {
      onOpenUnreadById(displayedInCapsule.id);
      return;
    }

    if (notifications.length > 0) {
      onCycleQueue();
    }
  };

  const handleToggleMute = () => {
    if (musicVolume > 0) {
      onChangeVolume(0);
    } else {
      onChangeVolume(lastNonZeroVolumeRef.current || 70);
    }
  };

  const VolumeIcon =
    musicVolume === 0 ? VolumeX : musicVolume < 50 ? Volume1 : Volume2;
  const activeMusicSourceName =
    displayedInCapsule?.demoId === 'demo-ytmusic' ? 'YouTube Music' : 'Spotify';

  return (
    <>
      {/* Efecto de haz luminoso y flash cuando se enciende / apaga la linterna */}
      {flashlightFlashKey > 0 && (
        <div
          key={`torch-flash-${flashlightFlashKey}`}
          aria-hidden="true"
          className="fixed inset-0 z-[9985] pointer-events-none si-torch-flash"
          style={{
            background: flashlightOn
              ? 'radial-gradient(ellipse 95% 65% at 50% 0%, rgba(255, 248, 214, 0.92) 0%, rgba(242, 212, 146, 0.35) 55%, transparent 100%)'
              : 'radial-gradient(ellipse 80% 45% at 50% 0%, rgba(255, 255, 255, 0.25) 0%, transparent 100%)',
          }}
        />
      )}

      {flashlightOn && (
        <div
          aria-hidden="true"
          className="fixed inset-x-0 top-0 h-[190px] z-[9984] pointer-events-none transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(ellipse 75% 85% at 50% 0%, rgba(255, 245, 200, 0.34) 0%, rgba(242, 212, 146, 0.12) 48%, transparent 100%)',
          }}
        />
      )}

      {/* Overlay transparente para detectar click fuera de la ventana, panel rápido o asistente de voz */}
      {(activeQueueNotif || volumeOpen || isVoiceActive) && (
        <div
          aria-hidden="true"
          onClick={() => {
            // En transferencia Nearby Share, click fuera NO cancela ni cierra; solo los botones
            if (isNearbyOpen) return;
            if (isVoiceActive) onCloseVoiceAssistant();
            if (volumeOpen) onCloseVolumeControl();
            if (activeQueueNotif) onCloseWindow();
          }}
          className="fixed inset-0 z-[9990] bg-transparent"
        />
      )}

      {/* Barra de estado fija: hora izquierda y 4G / 71% derecha */}
      <div className="relative z-40 h-[53px] shrink-0 flex items-center justify-between px-6 select-none pointer-events-none">
        <span
          className={`text-[14px] font-semibold tracking-tight text-white tabular-nums transition-opacity duration-200 ${
            isUnlockActive || isVoiceActive || (showingCapsuleContent && !isCompactMusic) ? 'opacity-0' : 'opacity-100'
          }`}
        >
          7:08
        </span>

        <div
          className={`flex items-center gap-1.5 text-[12px] font-semibold text-white tabular-nums transition-opacity duration-200 ${
            isUnlockActive || isVoiceActive || (showingCapsuleContent && !isCompactMusic) || circleMounted ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className="tracking-tight text-[11.5px]">4G</span>
          <span className="text-[12px]">71%</span>
          <svg
            width="20"
            height="10.5"
            viewBox="0 0 22 11"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="0.75"
              y="0.75"
              width="17.5"
              height="9.5"
              rx="2.6"
              stroke="#FFFFFF"
              strokeOpacity="0.65"
              strokeWidth="1.2"
            />
            <rect x="2.6" y="2.5" width="10.2" height="6" rx="1.4" fill="#FFFFFF" />
            <path
              d="M20 3.7V7.3C20.9 7 21.4 6.3 21.4 5.5C21.4 4.7 20.9 4 20 3.7Z"
              fill="#FFFFFF"
              fillOpacity="0.7"
            />
          </svg>
        </div>
      </div>

      {/* Dynamic Island SIEMPRE fija arriba, centrada */}
      <div
        role={notifications.length > 0 ? 'button' : undefined}
        tabIndex={notifications.length > 0 ? 0 : undefined}
        aria-label={
          isCompactMusic
            ? `${activeMusicSourceName}: toca para abrir o mantén presionado para volumen`
            : displayedInCapsule
            ? `Mi Isla: ${displayedInCapsule.title}`
            : 'Mi Isla'
        }
        onPointerDown={handleCapsulePointerDown}
        onPointerUp={handleCapsulePointerUp}
        onPointerLeave={clearHoldTimer}
        onPointerCancel={clearHoldTimer}
        onContextMenu={(e) => {
          if (settings.enabled && !isGameMode) e.preventDefault();
        }}
        onClick={handleCapsuleClick}
        onKeyDown={(e) => {
          if (!settings.enabled) return;
          if (e.key === 'Enter' || e.key === ' ') {
            if (isCompactMusic && !activeQueueNotif) {
              onOpenMusicWindow();
            } else if (notifications.length > 0) {
              onCycleQueue();
            }
          }
        }}
        className={`overflow-hidden text-white select-none touch-none cursor-pointer ${
          isHoldingCapsule ? 'si-capsule-holding' : ''
        } ${
          isFastChargeCapsule && !isUnlockActive ? 'si-island-green-flash' : ''
        } ${
          isUnlockFail || (isLowBatteryCapsule && !isUnlockActive) ? 'si-red-pulse' : ''
        } ${
          isTimerDoneCapsule && !isUnlockActive ? 'si-timer-done-pulse' : ''
        }`}
        style={{
          position: 'fixed',
          top: `${islandTop}px`,
          left: '50%',
          transform: `translateX(calc(-50% + ${islandX}px))${
            isGameMode && !isUnlockActive
              ? ' scale(0.68)'
              : isHoldingCapsule
              ? ' scale(0.95)'
              : ''
          }`,
          opacity: isGameMode && !isUnlockActive ? 0 : 1,
          pointerEvents: isGameMode && !isUnlockActive ? 'none' : 'auto',
          margin: '0 auto',
          zIndex: 9999,
          width: `${islandWidth}px`,
          height: `${islandHeight}px`,
          borderRadius,
          backgroundColor: isUnlockFail
            ? '#3E0909'
            : isVoiceActive
            ? '#0A0D16'
            : isLowBatteryCapsule && !isUnlockActive
            ? '#3B0909'
            : isFastChargeCapsule && !isUnlockActive
            ? '#082113'
            : '#000000',
          boxShadow: isUnlockSuccess || isVoiceActive
            ? shadowCss
            : isFullChargeCapsule && !isUnlockActive && liveBatteryPct >= 100
            ? '0 0 0 1px rgba(87, 223, 142, 0.55), 0 0 18px rgba(87, 223, 142, 0.35)'
            : shadowCss,
          transitionProperty: 'width, height, border-radius, box-shadow, background-color, transform, opacity',
          transitionDuration: isHoldingCapsule ? '220ms' : timing.duration,
          transitionTimingFunction: timing.easing,
        }}
      >
        {/* Indicador visual del segundo de pulsación para activar voz */}
        {isHoldingCapsule && !isVoiceActive && !isUnlockActive && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-white/15 overflow-hidden"
          >
            <div
              className="h-full w-full si-hold-progress"
              style={{
                background: 'linear-gradient(90deg, #7CC4FA 0%, #F2D492 100%)',
              }}
            />
          </div>
        )}

        {/* Cápsula activa del asistente con voz: Mic izquierda, centro libre para cámara, mini ondas derecha */}
        {isVoiceActive && (
          <div className="w-full h-full px-3.5 flex items-center justify-between gap-2 relative">
            {settings.cameraCutout !== 'sin-corte' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#121214] border border-white/10 flex items-center justify-center"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-[#25304A]" />
              </div>
            )}
            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className="w-[22px] h-[22px] rounded-full flex items-center justify-center si-voice-orb"
                style={{
                  background: 'linear-gradient(135deg, #7CC4FA 0%, #F2D492 100%)',
                  color: '#14120E',
                }}
              >
                <Mic className="w-3 h-3" strokeWidth={2.5} />
              </span>
              <span className="text-[11.5px] font-bold text-white/95 whitespace-nowrap">
                Voz
              </span>
            </div>
            <div className="flex-1 min-w-[38px]" aria-hidden="true" />
            <div className="flex items-center gap-[2.5px] h-[16px] shrink-0">
              {[10, 16, 12, 8].map((h, idx) => (
                <span
                  key={idx}
                  className="w-[2.5px] rounded-full si-voice-wave"
                  style={{
                    height: `${h}px`,
                    backgroundColor: idx % 2 === 0 ? '#7CC4FA' : '#F2D492',
                    animationDelay: `${idx * 95}ms`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Animación de desbloqueo correcto: sonrisa suave, foto circular izquierda y "Hola 👋" derecha con centro libre */}
        {isUnlockSuccess && (
          <div className="w-full h-full px-3 flex items-center justify-between gap-2 relative si-island-smile">
            {settings.cameraCutout !== 'sin-corte' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#121214] border border-white/10 flex items-center justify-center"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-[#25304A]" />
              </div>
            )}
            <div className="w-[28px] h-[28px] rounded-full overflow-hidden shrink-0 ring-[1.5px] ring-[#9EE0B8]/70 shadow-sm">
              <img
                src={userProfileAvatar}
                alt="Foto de perfil"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-[38px]" aria-hidden="true" />
            <span className="text-[13px] font-bold text-white leading-none whitespace-nowrap shrink-0 pr-0.5">
              Hola <span aria-hidden="true">👋</span>
            </span>
          </div>
        )}

        {/* Animación de fallo de desbloqueo: isla roja vibrante con candado izquierda y "Falló" derecha */}
        {isUnlockFail && (
          <div className="w-full h-full px-3.5 flex items-center justify-between gap-2 relative si-unlock-shake">
            {settings.cameraCutout !== 'sin-corte' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#1A0505] border border-red-400/20 flex items-center justify-center"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-[#25304A]" />
              </div>
            )}
            <div className="w-[24px] h-[24px] rounded-full bg-[#FF6B6B]/18 flex items-center justify-center shrink-0">
              <Lock className="w-3.5 h-3.5 text-[#FF6B6B]" strokeWidth={2.5} />
            </div>
            <div className="flex-1 min-w-[38px]" aria-hidden="true" />
            <span className="text-[12.5px] font-bold text-[#FFD1D1] leading-none whitespace-nowrap shrink-0">
              Falló
            </span>
          </div>
        )}

        {/* Estado audífonos desconectados (centro libre para cámara) */}
        {isHeadphonesDisconnectedCapsule && (
          <div className="w-full h-full px-3 flex items-center justify-between gap-2 relative">
            {settings.cameraCutout !== 'sin-corte' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#121214] border border-white/10 flex items-center justify-center"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-[#25304A]" />
              </div>
            )}
            <CompactEarbudIcon className="w-[19px] h-[19px] shrink-0" muted />
            <div className="flex-1 min-w-[38px]" aria-hidden="true" />
            <span className="text-[11.5px] font-bold text-[#FF8A8A] leading-none shrink-0">
              Off
            </span>
          </div>
        )}

        {/* Estado normal: cápsula negra pura #000000 sin puntos */}
        {!isUnlockActive && !isVoiceActive && !isHeadphonesDisconnectedCapsule && !showingCapsuleContent && (
          <div className="w-full h-full flex items-center justify-center relative px-3">
            {settings.cameraCutout !== 'sin-corte' && (
              <div className="w-3.5 h-3.5 rounded-full bg-[#121214] border border-white/10 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-[#25304A]" />
              </div>
            )}
          </div>
        )}

        {/* Cápsula compacta en modo música: 126px, vinilo nítido girando + centro negro + 4 barritas */}
        {!isUnlockActive && !isVoiceActive && !isHeadphonesDisconnectedCapsule && isCompactMusic && (
          <div className="w-full h-full px-[7px] flex items-center justify-between bg-[#000000]">
            <div
              key={currentTrack.id}
              className="w-[24px] h-[24px] rounded-full overflow-hidden shrink-0 si-cover-fade"
            >
              <img
                src={currentTrack.cover}
                alt={currentTrack.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover si-vinyl-spin"
                style={{
                  animationPlayState: musicPlaying ? 'running' : 'paused',
                }}
              />
            </div>

            <div className="flex-1" />

            <div className="flex items-center justify-end gap-[2.5px] h-[18px] pr-[3px] shrink-0">
              {COMPACT_BAR_SPECS.map((bar, i) => (
                <span
                  key={i}
                  className={`w-[2.5px] rounded-full ${musicPlaying ? 'si-wave-bar' : ''}`}
                  style={{
                    height: `${bar.height}px`,
                    backgroundColor: bar.color === '#F2D492' ? accentColor : '#FFFFFF',
                    animationDelay: bar.delay,
                    transform: musicPlaying ? undefined : 'scaleY(0.28)',
                    transition: 'transform 220ms ease',
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Otras notificaciones compactas: SIEMPRE divididas en extremos con centro LIBRE para la cámara frontal */}
        {!isUnlockActive && !isVoiceActive && !isHeadphonesDisconnectedCapsule && showingCapsuleContent && displayedInCapsule && !isCompactMusic && (
          <div
            className={`w-full h-full px-3.5 flex items-center justify-between gap-2 relative ${
              isLowBatteryCapsule || isTimerDoneCapsule ? 'si-low-vibrate' : ''
            }`}
          >
            {/* Referencia visual del lente frontal en el centro cuando el corte está activo */}
            {settings.cameraCutout !== 'sin-corte' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#121214] border border-white/10 flex items-center justify-center"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-[#25304A]" />
              </div>
            )}

            {isRecordingCapsule ? (
              <>
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF3B30] si-blink shrink-0 shadow-[0_0_8px_rgba(255,59,48,0.85)]" />
                <div className="flex-1 min-w-[34px]" />
                <span className="text-[12.5px] font-bold text-[#FF6B6B] tabular-nums tracking-tight shrink-0">
                  {formatTimerMMSS(screenRecSec)}
                </span>
              </>
            ) : isWeatherCapsule ? (
              <>
                {/* Extremo izquierdo: 24° ☀️ */}
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[13.5px] font-bold text-white tabular-nums leading-none">
                    24°
                  </span>
                  <span aria-hidden="true" className="text-[13px] leading-none">
                    ☀️
                  </span>
                </div>

                {/* Centro vacío reservado para la cámara frontal */}
                <div className="flex-1 min-w-[42px]" aria-hidden="true" />

                {/* Extremo derecho: Cajamarca */}
                <span className="text-[13px] font-bold text-white leading-none shrink-0">
                  Cajamarca
                </span>
              </>
            ) : isTimerDoneCapsule ? (
              <>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFA84C] si-blink shrink-0" />
                  <span className="text-[12px] font-bold text-[#F2D492] si-blink whitespace-nowrap">
                    ¡Tiempo!
                  </span>
                </div>
                <div className="flex-1 min-w-[34px]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStopTimer();
                  }}
                  className="h-[24px] px-2.5 rounded-full bg-[#F2D492] hover:bg-[#FFE3A6] text-[#1C1812] text-[11px] font-bold shrink-0 cursor-pointer active:scale-95 transition-transform"
                >
                  Apagar
                </button>
              </>
            ) : isTimerCapsule ? (
              <>
                <div className="relative w-[22px] h-[22px] flex items-center justify-center shrink-0">
                  <svg width="22" height="22" className="-rotate-90">
                    <circle
                      cx="11"
                      cy="11"
                      r={compactRingR}
                      fill="none"
                      stroke="rgba(255,255,255,0.22)"
                      strokeWidth="2.4"
                    />
                    <circle
                      cx="11"
                      cy="11"
                      r={compactRingR}
                      fill="none"
                      stroke={accentColor}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeDasharray={compactRingC}
                      strokeDashoffset={compactRingOffset}
                      className="transition-all duration-700"
                    />
                  </svg>
                </div>
                <div className="flex-1 min-w-[34px]" aria-hidden="true" />
                <span
                  className={`text-[12.5px] font-bold tabular-nums shrink-0 ${
                    timerPaused ? 'opacity-65' : ''
                  }`}
                  style={{ color: accentColor }}
                >
                  {formatTimerMMSS(timerRemainingSec)}
                </span>
              </>
            ) : isFastChargeCapsule ? (
              <>
                <div className="flex items-center gap-1 shrink-0">
                  <Zap className="w-[17px] h-[17px] text-[#57DF8E] fill-[#57DF8E] shrink-0 si-bolt-glow" />
                  <span className="text-[12px] font-bold text-white whitespace-nowrap">
                    67W
                  </span>
                </div>
                <div className="flex-1 min-w-[40px]" aria-hidden="true" />
                <span className="text-[12.5px] font-bold tabular-nums text-[#57DF8E] shrink-0">
                  {liveBatteryPct}%
                </span>
              </>
            ) : isNearbyCapsule ? (
              <>
                <AppLogoBadge
                  demoId="demo-nearby-share"
                  icon="share"
                  accentColor="#57DF8E"
                  size={20}
                />
                <div className="flex-1 min-w-[38px]" aria-hidden="true" />
                <span className="text-[12px] font-bold text-[#57DF8E] tabular-nums leading-none shrink-0">
                  {nearbyPhase === 'received' ? '✅' : `${nearbyPct}%`}
                </span>
              </>
            ) : isHeadphonesCapsule ? (
              <>
                <CompactEarbudIcon className="w-[19px] h-[19px] shrink-0" />
                <div className="flex-1 min-w-[38px]" aria-hidden="true" />
                <span className="text-[12px] font-bold text-[#7BE0A0] tabular-nums leading-none shrink-0">
                  {headphonesLowestPct}%
                </span>
              </>
            ) : isLowBatteryCapsule ? (
              <>
                <div className="flex items-center gap-1.5 shrink-0 si-blink">
                  <span className="w-2 h-2 rounded-full bg-[#FF4D4D] shrink-0" />
                  <span className="text-[12px] font-bold text-[#FFD1D1] tabular-nums">
                    15%
                  </span>
                </div>
                <div className="flex-1 min-w-[38px]" aria-hidden="true" />
                <span className="text-[11px] font-bold text-[#FFD1D1] si-blink whitespace-nowrap shrink-0">
                  Conecta
                </span>
              </>
            ) : (
              <>
                {/* Extremo izquierdo: icono / logo de la app */}
                <AppLogoBadge
                  demoId={displayedInCapsule.demoId}
                  icon={displayedInCapsule.icon}
                  accentColor={displayedInCapsule.accentColor}
                  size={22}
                />

                {/* Centro vacío libre para la cámara */}
                <div className="flex-1 min-w-[38px]" aria-hidden="true" />

                {/* Extremo derecho: % batería o indicador / badge corto */}
                {displayedInCapsule.kind === 'power' ? (
                  <span
                    className="text-[12px] font-bold tabular-nums shrink-0"
                    style={{
                      color:
                        displayedInCapsule.demoId === 'demo-full' ||
                        displayedInCapsule.demoId === 'demo-saver'
                          ? '#57DF8E'
                          : accentColor,
                    }}
                  >
                    {liveBatteryPct}%
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-white/90 whitespace-nowrap shrink-0 max-w-[64px] truncate">
                    {displayedInCapsule.compactRight}
                  </span>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Modo Juego: la isla se esconde y queda SOLO un puntito chiquito con el logo real de la app */}
      {isGameMode && settings.enabled && activeUnread && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!isDndMode) {
              onOpenUnreadById(activeUnread.id);
            }
          }}
          aria-label={`Notificación en Modo Juego: ${activeUnread.title}`}
          style={{
            position: 'fixed',
            top: `${islandTop + 5}px`,
            left: '50%',
            transform: `translateX(calc(-50% + ${islandX}px))`,
            width: '28px',
            height: '28px',
            borderRadius: '9999px',
            backgroundColor: '#000000',
            zIndex: 9999,
            border: '1px solid rgba(255,255,255,0.28)',
            boxShadow: '0 4px 14px rgba(0,0,0,0.65)',
          }}
          className="flex items-center justify-center cursor-pointer"
        >
          <span key={activeUnread.id} className="si-circle-enter flex items-center justify-center">
            <AppLogoBadge
              demoId={activeUnread.demoId}
              icon={activeUnread.icon}
              accentColor={activeUnread.accentColor}
              size={22}
            />
          </span>
        </button>
      )}

      {/* Círculo SIN NÚMERO: muestra los LOGOS REALES de las apps sin leer (desaparece cuando ya leíste todas) */}
      {circleMounted && !isGameMode && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (activeUnread) {
              onOpenUnreadById(activeUnread.id);
            } else {
              onCycleQueue();
            }
          }}
          aria-label="Abrir notificación sin leer"
          style={{
            position: 'fixed',
            top: `${islandTop + 2}px`,
            left: `calc(50% + ${Math.min(circleLeftOffset, visibleLogos.length > 1 ? 112 : 148)}px)`,
            height: '33px',
            borderRadius: '9999px',
            backgroundColor: '#000000',
            zIndex: 9998,
            border: '0.5px solid rgba(255,255,255,0.22)',
            boxShadow: '0 4px 14px rgba(0,0,0,0.55)',
          }}
          className={`flex items-center justify-center px-1 cursor-pointer ${
            circleExiting ? 'si-circle-exit pointer-events-none' : 'si-circle-enter'
          }`}
        >
          {visibleLogos.length <= 1 && displayedUnread ? (
            <div key={displayedUnread.id} className="si-cover-fade flex items-center justify-center">
              <AppLogoBadge
                demoId={displayedUnread.demoId}
                icon={displayedUnread.icon}
                accentColor={displayedUnread.accentColor}
                size={25}
              />
            </div>
          ) : (
            <div className="flex items-center -space-x-2 px-0.5">
              {visibleLogos.map((item) => {
                const isFocused = displayedUnread?.id === item.id;
                return (
                  <span
                    key={item.id}
                    className={`rounded-full ring-2 ring-black transition-transform duration-300 ${
                      isFocused ? 'scale-110 z-10' : 'scale-95 opacity-85'
                    }`}
                  >
                    <AppLogoBadge
                      demoId={item.demoId}
                      icon={item.icon}
                      accentColor={item.accentColor}
                      size={22}
                    />
                  </span>
                );
              })}
            </div>
          )}
        </button>
      )}

      {/* Aviso breve "Audífonos desconectados" debajo de la cápsula (centro de cámara libre) */}
      {isHeadphonesDisconnectedCapsule && (
        <div
          className="fixed inset-x-0 z-[9995] flex justify-center px-4 pointer-events-none"
          style={{ top: `${islandTop + 46}px` }}
        >
          <div className="si-island-enter inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#1C1212]/95 border border-[#FF6B6B]/40 shadow-[0_12px_28px_rgba(0,0,0,0.68)] backdrop-blur-xl">
            <CompactEarbudIcon className="w-4 h-4 shrink-0" muted />
            <span className="text-[12.5px] font-bold text-[#FFD1D1]">
              Audífonos desconectados
            </span>
          </div>
        </div>
      )}

      {/* Asistente de voz expandido (pulsación larga 1s o botón de micrófono) */}
      {isVoiceActive && (
        <VoiceAssistantPanel
          islandTop={islandTop}
          accentColor={accentColor}
          vibrationEnabled={settings.generalSettings.vibration}
          onClose={onCloseVoiceAssistant}
          onExecuteAction={onVoiceAction}
        />
      )}

      {/* Mini panel de acceso rápido al mantener presionada la cápsula: Linterna y Grabar Pantalla (+ volumen si suena música) */}
      {volumeOpen && !activeQueueNotif && !isVoiceActive && (
        <div
          className="fixed inset-x-0 z-[9995] px-4 pointer-events-none"
          style={{ top: `${islandTop + 48}px` }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className="relative w-full rounded-[24px] p-4 text-white overflow-hidden pointer-events-auto si-island-enter space-y-3.5"
            style={{
              background: 'rgba(26, 23, 19, 0.94)',
              backdropFilter: 'blur(22px)',
              WebkitBackdropFilter: 'blur(22px)',
              border: '0.5px solid rgba(255, 255, 255, 0.24)',
              boxShadow: '0 20px 44px rgba(0, 0, 0, 0.72)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold text-white">Acceso rápido</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onCloseVolumeControl();
                    onOpenVoiceAssistant();
                  }}
                  aria-label="Abrir asistente de voz"
                  className="h-7 px-2.5 rounded-full bg-white/10 hover:bg-white/20 flex items-center gap-1 text-[11px] font-semibold text-white/90 cursor-pointer transition-colors"
                >
                  <Mic className="w-3 h-3" style={{ color: accentColor }} />
                  <span>Voz</span>
                </button>
                <button
                  type="button"
                  onClick={onCloseVolumeControl}
                  aria-label="Cerrar panel rápido"
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 2 botones grandes: Linterna y Grabar Pantalla */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onToggleFlashlight}
                className="h-[88px] rounded-[20px] flex flex-col items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                style={{
                  backgroundColor: flashlightOn
                    ? 'rgba(242, 212, 146, 0.95)'
                    : 'rgba(255, 255, 255, 0.08)',
                  color: flashlightOn ? '#1C1812' : '#FFFFFF',
                  border: flashlightOn
                    ? '1px solid #FFF2CE'
                    : '0.5px solid rgba(255, 255, 255, 0.16)',
                  boxShadow: flashlightOn ? '0 0 22px rgba(242, 212, 146, 0.5)' : 'none',
                }}
              >
                <Flashlight className="w-6 h-6" />
                <span className="text-[13px] font-bold leading-none">Linterna</span>
                <span
                  className={`text-[10.5px] font-medium leading-none ${
                    flashlightOn ? 'text-[#1C1812]/75' : 'text-[#C9C2B5]'
                  }`}
                >
                  {flashlightOn ? 'Encendida' : 'Apagada'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleScreenRecording}
                className="h-[88px] rounded-[20px] flex flex-col items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                style={{
                  backgroundColor: screenRecording
                    ? 'rgba(239, 68, 68, 0.92)'
                    : 'rgba(255, 255, 255, 0.08)',
                  color: '#FFFFFF',
                  border: screenRecording
                    ? '1px solid rgba(255, 160, 160, 0.7)'
                    : '0.5px solid rgba(255, 255, 255, 0.16)',
                  boxShadow: screenRecording ? '0 0 22px rgba(239, 68, 68, 0.45)' : 'none',
                }}
              >
                {screenRecording ? (
                  <span className="w-5 h-5 rounded-full bg-white si-blink" />
                ) : (
                  <Video className="w-6 h-6" />
                )}
                <span className="text-[13px] font-bold leading-none">
                  {screenRecording ? 'Detener' : 'Grabar Pantalla'}
                </span>
                <span
                  className={`text-[10.5px] font-medium leading-none tabular-nums ${
                    screenRecording ? 'text-white/90' : 'text-[#C9C2B5]'
                  }`}
                >
                  {screenRecording ? formatTimerMMSS(screenRecSec) : 'Iniciar'}
                </span>
              </button>
            </div>

            {/* Control de volumen integrado si hay música sonando */}
            {isCompactMusic && (
              <div className="pt-2.5 border-t border-white/10 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <AppLogoBadge
                      demoId={displayedInCapsule?.demoId ?? 'demo-music'}
                      icon="music"
                      accentColor={displayedInCapsule?.accentColor ?? '#1DB954'}
                      size={18}
                    />
                    <span className="text-[11.5px] font-semibold text-[#C9C2B5] truncate">
                      {currentTrack.title} · {activeMusicSourceName}
                    </span>
                  </div>
                  <span
                    className="text-[12px] font-bold tabular-nums shrink-0"
                    style={{ color: accentColor }}
                  >
                    {musicVolume}%
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-label={musicVolume === 0 ? 'Activar sonido' : 'Silenciar'}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    style={{ color: musicVolume === 0 ? '#FF6B6B' : accentColor }}
                  >
                    <VolumeIcon className="w-4 h-4" />
                  </button>

                  <div className="relative flex-1 h-2 rounded-full bg-white/15 flex items-center">
                    <div
                      className="h-full rounded-full transition-all duration-100"
                      style={{ width: `${musicVolume}%`, backgroundColor: accentColor }}
                    />
                    <span
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full shadow-md pointer-events-none"
                      style={{ left: `${musicVolume}%`, backgroundColor: accentColor }}
                    />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={musicVolume}
                      onChange={(e) => onChangeVolume(Number(e.target.value))}
                      aria-label="Control de volumen"
                      className="absolute inset-0 w-full h-5 -top-1.5 opacity-0 cursor-pointer"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onToggleMusicPlaying();
                      if (musicPlaying) {
                        onCloseVolumeControl();
                      }
                    }}
                    aria-label={musicPlaying ? 'Pausar música' : 'Reanudar música'}
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
                    style={{ backgroundColor: accentColor, color: '#1C1812' }}
                  >
                    {musicPlaying ? (
                      <Pause className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Ventana única limpia (sin barra inferior); click fuera la cierra con animación */}
      {activeQueueNotif && (
        <div
          className="fixed inset-x-0 z-[9994] px-4 pointer-events-none"
          style={{ top: `${islandTop + 48}px` }}
        >
          <FloatingNotificationWindow
            key={activeQueueNotif.id}
            notification={activeQueueNotif}
            isClosing={isClosingWindow}
            musicPlaying={musicPlaying}
            musicTrackIndex={musicTrackIndex}
            musicSec={musicSec}
            liveBatteryPct={liveBatteryPct}
            liveBatteryMins={liveBatteryMins}
            timerPaused={timerPaused}
            timerTotalSec={timerTotalSec}
            timerRemainingSec={timerRemainingSec}
            timerFinished={timerFinished}
            onToggleTimerPause={onToggleTimerPause}
            onStopTimer={onStopTimer}
            onTestTimerFinish={onTestTimerFinish}
            onToggleMusicPlaying={onToggleMusicPlaying}
            onChangeMusicTrack={onChangeMusicTrack}
            onSeekMusicSec={onSeekMusicSec}
            onClose={onDismissNotification}
            onReply={onReplyNotification}
            whatsAppDraft={whatsAppDraft}
            whatsAppSentText={whatsAppSentText}
            keyboardOpen={keyboardOpen}
            onChangeWhatsAppDraft={setWhatsAppDraft}
            onToggleKeyboard={() => setKeyboardOpen((open) => !open)}
            onFocusWhatsAppInput={() => setKeyboardOpen(true)}
            onSendWhatsAppReply={handleSendWhatsAppReply}
            headphonesMode={headphonesMode}
            headphonesLeftPct={80}
            headphonesRightPct={75}
            headphonesCasePct={60}
            onChangeHeadphonesMode={onChangeHeadphonesMode}
            onDisconnectHeadphones={onDisconnectHeadphones}
            nearbyPhase={nearbyPhase}
            nearbyPct={nearbyPct}
            onAcceptNearby={onAcceptNearby}
            onRejectNearby={onRejectNearby}
            onOpenNearbyFile={onOpenNearbyFile}
            flashlightOn={flashlightOn}
            flashlightFlashKey={flashlightFlashKey}
            onToggleFlashlight={onToggleFlashlight}
            accentColor={accentColor}
          />
        </div>
      )}

      {/* Teclado virtual interactivo para responder WhatsApp desde la isla */}
      {isWhatsAppOpen && keyboardOpen && !whatsAppSentText && !isClosingWindow && (
        <WhatsAppKeyboard
          onKey={(char) => setWhatsAppDraft((prev) => prev + char)}
          onBackspace={() => setWhatsAppDraft((prev) => prev.slice(0, -1))}
          onSend={() => handleSendWhatsAppReply(whatsAppDraft)}
          canSend={Boolean(whatsAppDraft.trim())}
        />
      )}
    </>
  );
}
