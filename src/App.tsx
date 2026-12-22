import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AjustesScreen } from './components/smart-island/AjustesScreen';
import { ATiScreen } from './components/smart-island/ATiScreen';
import { BottomNavBar } from './components/smart-island/BottomNavBar';
import { DemoScreen } from './components/smart-island/DemoScreen';
import { HomeScreen } from './components/smart-island/HomeScreen';
import { LockScreenOverlay } from './components/smart-island/LockScreenOverlay';
import { OfflineIndicator } from './components/smart-island/OfflineIndicator';
import { ReceivedPhotoModal } from './components/smart-island/ReceivedPhotoModal';
import { SplashScreen } from './components/smart-island/SplashScreen';
import { StatusBarAndIsland } from './components/smart-island/StatusBarAndIsland';
import { UnsupportedAndroidScreen } from './components/smart-island/UnsupportedAndroidScreen';
import type { VoiceAction } from './components/smart-island/VoiceAssistantPanel';
import { detectAndroidVersion } from './utils/androidCompat';
import { MUSIC_TRACKS } from './data/musicTracks';
import {
  ACCENT_THEMES,
  INITIAL_STATE,
} from './data/smartIslandData';
import type {
  DemoItem,
  IslandNotification,
  IslandSettingsState,
  NavTab,
} from './types/smartIsland';

const STORAGE_KEY = 'smart_island_app_state_v1';
const NOTIFS_STORAGE_KEY = 'smart_island_notifications_v1';
const BACKUP_STORAGE_KEY = 'smart_island_backup_v1';

const SPANISH_MONTHS_SHORT = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
];

function formatBackupDate(date: Date): string {
  const day = date.getDate();
  const month = SPANISH_MONTHS_SHORT[date.getMonth()];
  const year = date.getFullYear();
  let hours = date.getHours();
  const mins = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${day} ${month} ${year}, ${hours}:${mins} ${ampm}`;
}

interface IslandBackupSnapshot {
  version: 1;
  savedAtIso: string;
  savedAtLabel: string;
  settings: IslandSettingsState;
  notifications: IslandNotification[];
  musicPlaying: boolean;
  musicTrackIndex: number;
  musicSec: number;
  musicVolume: number;
  liveBatteryPct: number;
  liveBatteryMins: number;
  headphonesConnected: boolean;
  headphonesMode: 'anc' | 'transparent';
  timerActive: boolean;
  timerPaused: boolean;
  timerTotalSec: number;
  timerRemainingSec: number;
  flashlightOn: boolean;
}

export default function App() {
  const androidCompat = useMemo(() => detectAndroidVersion(), []);
  const [simulateOldAndroid, setSimulateOldAndroid] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  // Vista compacta temporal (5s) en la cápsula al llegar un aviso (NO abre ninguna ventana sola)
  const [capsulePreviewId, setCapsulePreviewId] = useState<string | null>(null);
  // Índice de la ÚNICA ventana abierta manualmente al tocar cápsula o círculo (null = ninguna abierta)
  const [queueOpenIndex, setQueueOpenIndex] = useState<number | null>(null);
  const [isClosingWindow, setIsClosingWindow] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(true);
  const [musicTrackIndex, setMusicTrackIndex] = useState(0);
  const [musicSec, setMusicSec] = useState(84);
  const [musicVolume, setMusicVolume] = useState(72);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [liveBatteryPct, setLiveBatteryPct] = useState(71);
  const [liveBatteryMins, setLiveBatteryMins] = useState(28);
  // Estado del temporizador en vivo (se muestra en la cápsula sin abrir ventana)
  const [timerActive, setTimerActive] = useState(false);
  const [timerPaused, setTimerPaused] = useState(false);
  const [timerTotalSec, setTimerTotalSec] = useState(300);
  const [timerRemainingSec, setTimerRemainingSec] = useState(299);
  const [timerFinished, setTimerFinished] = useState(false);
  // Acceso rápido: Linterna y Grabación de pantalla
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [flashlightFlashKey, setFlashlightFlashKey] = useState(0);
  const [screenRecording, setScreenRecording] = useState(false);
  const [screenRecSec, setScreenRecSec] = useState(12);
  // Estado de bloqueo / animación de desbloqueo (solo se activa al desbloquear, nunca cuando ya está desbloqueado)
  const [isPhoneLocked, setIsPhoneLocked] = useState(false);
  const [unlockState, setUnlockState] = useState<'idle' | 'success' | 'fail'>('idle');
  // Estado del asistente con voz (se abre al mantener presionada la cápsula 1s)
  const [voiceOpen, setVoiceOpen] = useState(false);
  // Estado de audífonos Bluetooth (Izq 80%, Der 75%, Caja 60%)
  const [headphonesConnected, setHeadphonesConnected] = useState(false);
  const [headphonesDisconnectedToast, setHeadphonesDisconnectedToast] = useState(false);
  const [headphonesMode, setHeadphonesMode] = useState<'anc' | 'transparent'>('anc');
  // Estado de transferencia de archivos Bluetooth / Nearby Share (Juan envía foto)
  const [nearbyPhase, setNearbyPhase] = useState<'incoming' | 'downloading' | 'received'>('incoming');
  const [nearbyPct, setNearbyPct] = useState(0);
  const [nearbyPhotoModalOpen, setNearbyPhotoModalOpen] = useState(false);
  // Copia de seguridad local en el teléfono (persiste aunque se cierre la app)
  const [backupSavedAt, setBackupSavedAt] = useState<string | null>(() => {
    try {
      const raw = window.localStorage.getItem(BACKUP_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<IslandBackupSnapshot>;
        if (typeof parsed.savedAtLabel === 'string') return parsed.savedAtLabel;
      }
    } catch {
      // Sin copia previa
    }
    return null;
  });
  const [backupFeedback, setBackupFeedback] = useState<'idle' | 'saved' | 'restored'>('idle');

  const previewTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const replayTimerRef = useRef<number | null>(null);
  const unlockTimerRef = useRef<number | null>(null);
  const headphonesExpandTimerRef = useRef<number | null>(null);
  const headphonesToastTimerRef = useRef<number | null>(null);
  const nearbyProgressTimerRef = useRef<number | null>(null);
  const morningWeatherShownRef = useRef(false);

  const [notifications, setNotifications] = useState<IslandNotification[]>(() => {
    try {
      const saved = window.localStorage.getItem(NOTIFS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as IslandNotification[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Continuar con lista vacía
    }
    return [];
  });

  const [settings, setSettings] = useState<IslandSettingsState>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<IslandSettingsState>;
        return {
          ...INITIAL_STATE,
          ...parsed,
          islandWidthPx:
            typeof parsed.islandWidthPx === 'number'
              ? parsed.islandWidthPx
              : INITIAL_STATE.islandWidthPx,
          islandOffsetX:
            typeof parsed.islandOffsetX === 'number'
              ? parsed.islandOffsetX
              : INITIAL_STATE.islandOffsetX,
          islandOffsetY:
            typeof parsed.islandOffsetY === 'number'
              ? parsed.islandOffsetY
              : INITIAL_STATE.islandOffsetY,
          powerToggles: { ...INITIAL_STATE.powerToggles, ...parsed.powerToggles },
          connectivityToggles: {
            ...INITIAL_STATE.connectivityToggles,
            ...parsed.connectivityToggles,
          },
          activityToggles: {
            ...INITIAL_STATE.activityToggles,
            ...parsed.activityToggles,
          },
          exemptApps: { ...INITIAL_STATE.exemptApps, ...parsed.exemptApps },
          generalSettings: {
            ...INITIAL_STATE.generalSettings,
            ...parsed.generalSettings,
            expandOnlyOnTap:
              typeof parsed.generalSettings?.expandOnlyOnTap === 'boolean'
                ? parsed.generalSettings.expandOnlyOnTap
                : INITIAL_STATE.generalSettings.expandOnlyOnTap,
            gameMode:
              typeof parsed.generalSettings?.gameMode === 'boolean'
                ? parsed.generalSettings.gameMode
                : INITIAL_STATE.generalSettings.gameMode,
            doNotDisturb:
              typeof parsed.generalSettings?.doNotDisturb === 'boolean'
                ? parsed.generalSettings.doNotDisturb
                : INITIAL_STATE.generalSettings.doNotDisturb,
          },
        };
      }
    } catch {
      // Continuar con valores iniciales
    }
    return INITIAL_STATE;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Sin almacenamiento persistente disponible
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTIFS_STORAGE_KEY, JSON.stringify(notifications));
    } catch {
      // Sin almacenamiento persistente disponible
    }
  }, [notifications]);

  useEffect(() => {
    if (!showSplash) return;
    const timer = window.setTimeout(() => {
      setShowSplash(false);
    }, 1700);
    return () => window.clearTimeout(timer);
  }, [showSplash]);

  const clearPreviewTimer = useCallback(() => {
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
  }, []);

  // Tras 5s en modo compacto, la cápsula vuelve suavemente a negro normal SIN borrar la notificación de la cola
  useEffect(() => {
    clearPreviewTimer();
    if (!capsulePreviewId) return;
    previewTimerRef.current = window.setTimeout(() => {
      setCapsulePreviewId(null);
    }, 5000);
    return clearPreviewTimer;
  }, [capsulePreviewId, clearPreviewTimer]);

  const accentColor = useMemo(() => {
    return (
      ACCENT_THEMES.find((theme) => theme.id === settings.accentTheme)?.hex ??
      '#F2D492'
    );
  }, [settings.accentTheme]);

  const activeMusicNotif = useMemo<IslandNotification | null>(() => {
    return (
      notifications.find(
        (n) => n.kind === 'music' || n.demoId === 'demo-music' || n.demoId === 'demo-ytmusic'
      ) ?? null
    );
  }, [notifications]);

  const isGameMode = settings.generalSettings.gameMode;
  const isDndMode = settings.generalSettings.doNotDisturb;

  const activeTimerNotif = useMemo<IslandNotification | null>(() => {
    return (
      notifications.find((n) => n.demoId === 'demo-timer') ?? null
    );
  }, [notifications]);

  // Cápsula de música PERSISTENTE: mientras suene Spotify o YouTube Music, no desaparece hasta pausar
  const persistentMusicNotif = useMemo<IslandNotification | null>(() => {
    if (isGameMode || isDndMode) return null;
    return musicPlaying && activeMusicNotif ? activeMusicNotif : null;
  }, [musicPlaying, activeMusicNotif, isGameMode, isDndMode]);

  const persistentTimerNotif = useMemo<IslandNotification | null>(() => {
    if (isGameMode || isDndMode || !timerActive) return null;
    if (activeTimerNotif) return activeTimerNotif;
    return {
      id: 'demo-timer-live',
      demoId: 'demo-timer',
      title: 'Temporizador',
      subtitle: timerFinished ? '¡Tiempo!' : 'Conteo en vivo',
      expandedTitle: 'Temporizador',
      expandedSubtitle: timerFinished ? 'El temporizador terminó' : 'Conteo en vivo en la cápsula',
      icon: 'timer',
      accentColor: '#F2D492',
      compactRight: '04:59',
      kind: 'timer',
      timestamp: 'Ahora',
      read: true,
    };
  }, [isGameMode, isDndMode, timerActive, activeTimerNotif, timerFinished]);

  const persistentRecNotif = useMemo<IslandNotification | null>(() => {
    if (isGameMode || isDndMode || !screenRecording) return null;
    const existing = notifications.find((n) => n.demoId === 'demo-screen-rec');
    if (existing) return existing;
    return {
      id: 'demo-screen-rec-live',
      demoId: 'demo-screen-rec',
      title: 'Grabación de pantalla',
      subtitle: 'Capturando 1080p',
      expandedTitle: 'Grabando pantalla',
      expandedSubtitle: 'Audio del sistema incluido',
      icon: 'video',
      accentColor: '#F48484',
      compactRight: 'REC',
      kind: 'activity',
      timestamp: 'Ahora',
      read: true,
    };
  }, [isGameMode, isDndMode, screenRecording, notifications]);

  const persistentHeadphonesNotif = useMemo<IslandNotification | null>(() => {
    if (isGameMode || isDndMode || !headphonesConnected) return null;
    const existing = notifications.find((n) => n.demoId === 'demo-headphones');
    if (existing) return existing;
    return {
      id: 'demo-headphones-live',
      demoId: 'demo-headphones',
      title: 'Audífonos Bluetooth',
      subtitle: 'Izq 80% · Der 75% · Caja 60%',
      expandedTitle: 'Audífonos conectados',
      expandedSubtitle: headphonesMode === 'anc' ? 'Cancelación de ruido' : 'Modo Transparente',
      icon: 'headphones',
      accentColor: '#7BE0A0',
      compactRight: '75%',
      badgeText: '75%',
      progress: 75,
      kind: 'connectivity',
      timestamp: 'Ahora',
      read: true,
    };
  }, [isGameMode, isDndMode, headphonesConnected, headphonesMode, notifications]);

  const capsuleNotification = useMemo<IslandNotification | null>(() => {
    if (isGameMode || isDndMode) return null;
    if (timerFinished && persistentTimerNotif) return persistentTimerNotif;
    if (capsulePreviewId) {
      const preview = notifications.find((n) => n.id === capsulePreviewId);
      if (preview) return preview;
    }
    if (persistentRecNotif) return persistentRecNotif;
    if (persistentTimerNotif) return persistentTimerNotif;
    if (persistentHeadphonesNotif) return persistentHeadphonesNotif;
    return persistentMusicNotif;
  }, [capsulePreviewId, notifications, persistentMusicNotif, persistentTimerNotif, persistentRecNotif, persistentHeadphonesNotif, timerFinished, isGameMode, isDndMode]);

  // Contador en vivo de grabación de pantalla (inicia en 00:12)
  useEffect(() => {
    if (!screenRecording) return;
    const id = window.setInterval(() => {
      setScreenRecSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [screenRecording]);

  const activeDemoId = useMemo<string | null>(() => {
    if (queueOpenIndex !== null && notifications[queueOpenIndex]) {
      return notifications[queueOpenIndex].demoId;
    }
    return capsuleNotification?.demoId ?? null;
  }, [queueOpenIndex, notifications, capsuleNotification]);

  // Clima matutino automático: "24° ☀️ Cajamarca" por 5 segundos al terminar el splash
  useEffect(() => {
    if (showSplash || morningWeatherShownRef.current) return;
    morningWeatherShownRef.current = true;
    if (!settings.enabled || isGameMode || isDndMode) return;

    const now = new Date();
    const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const weatherNotif: IslandNotification = {
      id: `demo-weather-morning-${Date.now()}`,
      demoId: 'demo-weather',
      title: '24° ☀️ Cajamarca',
      subtitle: '24° ☀️ Mañana soleada',
      expandedTitle: 'Cajamarca · 24° ☀️',
      expandedSubtitle: 'Mañana despejada · Viento suave 9 km/h',
      icon: 'cloud',
      accentColor: '#F2D492',
      compactRight: '24°',
      badgeText: '24°',
      kind: 'activity',
      timestamp,
      read: true,
    };
    setNotifications((prev) => [
      weatherNotif,
      ...prev.filter((n) => n.demoId !== 'demo-weather'),
    ]);
    setCapsulePreviewId(weatherNotif.id);
  }, [showSplash, settings.enabled, isGameMode, isDndMode]);

  // Motor de temporizador en vivo (corre aunque la ventana esté cerrada)
  useEffect(() => {
    if (!timerActive || timerPaused || timerFinished) return;
    const id = window.setInterval(() => {
      setTimerRemainingSec((prev) => {
        if (prev <= 1) {
          setTimerFinished(true);
          if (settings.generalSettings.vibration) {
            try {
              navigator.vibrate?.([120, 70, 120, 70, 120]);
            } catch {
              // Dispositivo sin vibración
            }
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive, timerPaused, timerFinished, settings.generalSettings.vibration]);

  // Avance continuo de la canción en vivo (se mantiene sincronizado aunque la ventana esté cerrada)
  useEffect(() => {
    if (!activeMusicNotif || !musicPlaying) return;
    const duration = (MUSIC_TRACKS[musicTrackIndex] ?? MUSIC_TRACKS[0]).duration;
    const id = window.setInterval(() => {
      setMusicSec((prev) => (prev + 1 >= duration ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeMusicNotif, musicPlaying, musicTrackIndex]);

  // Motor de batería en vivo sincronizado entre cápsula y ventana para los 5 estados
  useEffect(() => {
    if (activeDemoId === 'demo-plugged') {
      setLiveBatteryPct(71);
      setLiveBatteryMins(24);
      const id = window.setInterval(() => {
        setLiveBatteryPct((prev) => (prev >= 99 ? 71 : prev + 1));
        setLiveBatteryMins((prev) => (prev <= 1 ? 24 : prev - 1));
      }, 1150);
      return () => window.clearInterval(id);
    }

    if (activeDemoId === 'demo-unplugged') {
      setLiveBatteryPct(71);
      const id = window.setInterval(() => {
        setLiveBatteryPct((prev) => (prev <= 42 ? 71 : prev - 1));
      }, 1500);
      return () => window.clearInterval(id);
    }

    if (activeDemoId === 'demo-full') {
      setLiveBatteryPct(95);
      const id = window.setInterval(() => {
        setLiveBatteryPct((prev) => {
          if (prev >= 100) {
            window.clearInterval(id);
            return 100;
          }
          return prev + 1;
        });
      }, 360);
      return () => window.clearInterval(id);
    }

    if (activeDemoId === 'demo-low') {
      setLiveBatteryPct(15);
      if (settings.generalSettings.vibration) {
        try {
          navigator.vibrate?.([70, 50, 70]);
        } catch {
          // Dispositivo sin vibración
        }
      }
      return;
    }

    if (activeDemoId === 'demo-saver') {
      setLiveBatteryPct(38);
      return;
    }
  }, [activeDemoId, settings.generalSettings.vibration]);

  const handleUpdate = (patch: Partial<IslandSettingsState>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleFeature = (
    group: 'powerToggles' | 'connectivityToggles' | 'activityToggles',
    id: string
  ) => {
    setSettings((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [id]: !prev[group][id],
      },
    }));
  };

  const stopReplay = useCallback(() => {
    if (replayTimerRef.current !== null) {
      window.clearInterval(replayTimerRef.current);
      replayTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopReplay();
      if (unlockTimerRef.current !== null) {
        window.clearTimeout(unlockTimerRef.current);
        unlockTimerRef.current = null;
      }
      if (headphonesExpandTimerRef.current !== null) {
        window.clearTimeout(headphonesExpandTimerRef.current);
        headphonesExpandTimerRef.current = null;
      }
      if (headphonesToastTimerRef.current !== null) {
        window.clearTimeout(headphonesToastTimerRef.current);
        headphonesToastTimerRef.current = null;
      }
      if (nearbyProgressTimerRef.current !== null) {
        window.clearInterval(nearbyProgressTimerRef.current);
        nearbyProgressTimerRef.current = null;
      }
    };
  }, [stopReplay]);

  const clearUnlockTimer = useCallback(() => {
    if (unlockTimerRef.current !== null) {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = null;
    }
  }, []);

  const triggerUnlockSuccess = useCallback(() => {
    clearUnlockTimer();
    setIsPhoneLocked(false);
    setQueueOpenIndex(null);
    setVolumeOpen(false);
    setVoiceOpen(false);
    setCapsulePreviewId(null);
    setUnlockState('success');
    unlockTimerRef.current = window.setTimeout(() => {
      setUnlockState('idle');
      unlockTimerRef.current = null;
    }, 2000);
  }, [clearUnlockTimer]);

  const handleVoiceAction = useCallback(
    (action: VoiceAction) => {
      setVoiceOpen(false);
      setVolumeOpen(false);
      stopReplay();

      const now = new Date();
      const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      if (action.type === 'music') {
        setMusicPlaying(true);
        const musicNotif: IslandNotification = {
          id: `demo-music-voice-${Date.now()}`,
          demoId: 'demo-music',
          title: 'Spotify',
          subtitle: 'Café de la tarde · Lo-Fi',
          expandedTitle: 'Café de la tarde',
          expandedSubtitle: 'Estudio Nocturno · Lo-Fi Chill',
          icon: 'music',
          accentColor: '#1DB954',
          compactRight: '02:14',
          kind: 'music',
          timestamp,
          read: true,
        };
        setNotifications((prev) => [
          musicNotif,
          ...prev.filter(
            (n) => n.kind !== 'music' && n.demoId !== 'demo-music' && n.demoId !== 'demo-ytmusic'
          ),
        ]);
        setCapsulePreviewId(null);
        setQueueOpenIndex(0);
        return;
      }

      if (action.type === 'call-mama') {
        const callNotif: IslandNotification = {
          id: `demo-call-mama-${Date.now()}`,
          demoId: 'demo-call-mama',
          title: 'Mamá',
          subtitle: 'Llamando... · Móvil',
          expandedTitle: 'Mamá',
          expandedSubtitle: 'Llamando... · Móvil',
          icon: 'phone-call',
          accentColor: '#57DF8E',
          compactRight: 'Mamá',
          kind: 'call',
          timestamp,
          read: true,
        };
        setNotifications((prev) => [
          callNotif,
          ...prev.filter((n) => n.demoId !== 'demo-call-mama'),
        ]);
        setCapsulePreviewId(null);
        setQueueOpenIndex(0);
        return;
      }

      if (action.type === 'timer') {
        const timerNotif: IslandNotification = {
          id: `demo-timer-voice-${Date.now()}`,
          demoId: 'demo-timer',
          title: 'Temporizador',
          subtitle: `${action.label} restantes`,
          expandedTitle: 'Temporizador',
          expandedSubtitle: 'Conteo en vivo en la cápsula',
          icon: 'timer',
          accentColor: '#F2D492',
          compactRight: action.label,
          kind: 'timer',
          timestamp,
          read: true,
        };
        setTimerTotalSec(action.seconds);
        setTimerRemainingSec(Math.max(1, action.seconds - 1));
        setTimerPaused(false);
        setTimerFinished(false);
        setTimerActive(true);
        setNotifications((prev) => [
          timerNotif,
          ...prev.filter((n) => n.demoId !== 'demo-timer'),
        ]);
        setQueueOpenIndex(null);
        setCapsulePreviewId(null);
        return;
      }

      if (action.type === 'weather') {
        const weatherNotif: IslandNotification = {
          id: `demo-weather-voice-${Date.now()}`,
          demoId: 'demo-weather',
          title: '24° ☀️ Cajamarca',
          subtitle: '24° ☀️ Mañana soleada',
          expandedTitle: 'Cajamarca · 24° ☀️',
          expandedSubtitle: 'Mañana despejada · Viento suave 9 km/h',
          icon: 'cloud',
          accentColor: '#F2D492',
          compactRight: '24°',
          badgeText: '24°',
          kind: 'activity',
          timestamp,
          read: true,
        };
        setNotifications((prev) => [
          weatherNotif,
          ...prev.filter((n) => n.demoId !== 'demo-weather'),
        ]);
        setQueueOpenIndex(null);
        setCapsulePreviewId(weatherNotif.id);
        if (previewTimerRef.current !== null) {
          window.clearTimeout(previewTimerRef.current);
        }
        previewTimerRef.current = window.setTimeout(() => {
          setCapsulePreviewId((cur) => (cur === weatherNotif.id ? null : cur));
          previewTimerRef.current = null;
        }, 5000);
      }
    },
    [stopReplay]
  );

  const clearHeadphonesTimers = useCallback(() => {
    if (headphonesExpandTimerRef.current !== null) {
      window.clearTimeout(headphonesExpandTimerRef.current);
      headphonesExpandTimerRef.current = null;
    }
    if (headphonesToastTimerRef.current !== null) {
      window.clearTimeout(headphonesToastTimerRef.current);
      headphonesToastTimerRef.current = null;
    }
  }, []);

  const handleDisconnectHeadphones = useCallback(() => {
    clearHeadphonesTimers();
    setHeadphonesConnected(false);
    setNotifications((prev) => prev.filter((n) => n.demoId !== 'demo-headphones'));
    setQueueOpenIndex((cur) => {
      if (cur !== null && notifications[cur]?.demoId === 'demo-headphones') return null;
      return cur;
    });
    setCapsulePreviewId(null);
    setHeadphonesDisconnectedToast(true);
    if (settings.generalSettings.vibration) {
      try {
        navigator.vibrate?.([45, 40, 45]);
      } catch {
        // Sin vibración háptica
      }
    }
    headphonesToastTimerRef.current = window.setTimeout(() => {
      setHeadphonesDisconnectedToast(false);
      headphonesToastTimerRef.current = null;
    }, 2400);
  }, [clearHeadphonesTimers, notifications, settings.generalSettings.vibration]);

  const handleConnectHeadphones = useCallback(() => {
    clearHeadphonesTimers();
    setHeadphonesDisconnectedToast(false);
    setHeadphonesConnected(true);
    setVolumeOpen(false);
    setVoiceOpen(false);
    stopReplay();

    const now = new Date();
    const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const hpNotif: IslandNotification = {
      id: `demo-headphones-${Date.now()}`,
      demoId: 'demo-headphones',
      title: 'Audífonos Bluetooth',
      subtitle: 'Izq 80% · Der 75% · Caja 60%',
      expandedTitle: 'Audífonos conectados',
      expandedSubtitle: headphonesMode === 'anc' ? 'Cancelación de ruido' : 'Modo Transparente',
      icon: 'headphones',
      accentColor: '#7BE0A0',
      compactRight: '75%',
      badgeText: '75%',
      progress: 75,
      kind: 'connectivity',
      timestamp,
      read: true,
    };
    setNotifications((prev) => [
      hpNotif,
      ...prev.filter((n) => n.demoId !== 'demo-headphones'),
    ]);
    setCapsulePreviewId(null);
    setQueueOpenIndex(0);

    // Expande automáticamente 3 segundos y luego vuelve a la cápsula compacta (icono + 75%)
    headphonesExpandTimerRef.current = window.setTimeout(() => {
      setQueueOpenIndex((cur) => (cur === 0 ? null : cur));
      headphonesExpandTimerRef.current = null;
    }, 3000);
  }, [clearHeadphonesTimers, headphonesMode, stopReplay]);

  const handleChangeHeadphonesMode = useCallback(
    (mode: 'anc' | 'transparent') => {
      setHeadphonesMode(mode);
      if (settings.generalSettings.vibration) {
        try {
          navigator.vibrate?.(22);
        } catch {
          // Sin vibración háptica
        }
      }
      if (headphonesExpandTimerRef.current !== null) {
        window.clearTimeout(headphonesExpandTimerRef.current);
      }
      headphonesExpandTimerRef.current = window.setTimeout(() => {
        setQueueOpenIndex((cur) => (cur === 0 ? null : cur));
        headphonesExpandTimerRef.current = null;
      }, 3000);
    },
    [settings.generalSettings.vibration]
  );

  const stopNearbyTimer = useCallback(() => {
    if (nearbyProgressTimerRef.current !== null) {
      window.clearInterval(nearbyProgressTimerRef.current);
      nearbyProgressTimerRef.current = null;
    }
  }, []);

  const handleStartNearbyShare = useCallback(() => {
    stopNearbyTimer();
    stopReplay();
    setVolumeOpen(false);
    setVoiceOpen(false);
    setNearbyPhase('incoming');
    setNearbyPct(0);
    setNearbyPhotoModalOpen(false);

    const now = new Date();
    const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const transferNotif: IslandNotification = {
      id: `demo-nearby-share-${Date.now()}`,
      demoId: 'demo-nearby-share',
      title: 'Nearby Share · Juan',
      subtitle: 'Juan te está enviando una foto (4.2 MB)',
      expandedTitle: 'Juan te está enviando una foto',
      expandedSubtitle: 'Bluetooth / Nearby Share · 4.2 MB',
      icon: 'share',
      accentColor: '#57DF8E',
      compactRight: '0%',
      badgeText: '4.2 MB',
      progress: 0,
      kind: 'connectivity',
      timestamp,
      read: true,
    };
    setNotifications((prev) => [
      transferNotif,
      ...prev.filter((n) => n.demoId !== 'demo-nearby-share'),
    ]);
    setCapsulePreviewId(null);
    setQueueOpenIndex(0);
  }, [stopNearbyTimer, stopReplay]);

  const handleAcceptNearby = useCallback(() => {
    stopNearbyTimer();
    setNearbyPhase('downloading');
    setNearbyPct(0);
    if (settings.generalSettings.vibration) {
      try {
        navigator.vibrate?.(18);
      } catch {
        // Sin vibración háptica
      }
    }
    nearbyProgressTimerRef.current = window.setInterval(() => {
      setNearbyPct((prev) => {
        const next = Math.min(100, prev + 5);
        if (next >= 100) {
          stopNearbyTimer();
          setNearbyPhase('received');
          if (settings.generalSettings.vibration) {
            try {
              navigator.vibrate?.([24, 36, 24]);
            } catch {
              // Sin vibración háptica
            }
          }
        }
        return next;
      });
    }, 160);
  }, [settings.generalSettings.vibration, stopNearbyTimer]);

  const handleRejectNearby = useCallback(() => {
    stopNearbyTimer();
    setNearbyPhase('incoming');
    setNearbyPct(0);
    setNearbyPhotoModalOpen(false);
    setNotifications((prev) => prev.filter((n) => n.demoId !== 'demo-nearby-share'));
    setQueueOpenIndex(null);
    setCapsulePreviewId(null);
  }, [stopNearbyTimer]);

  const handleOpenNearbyFile = useCallback(() => {
    stopNearbyTimer();
    setNearbyPhotoModalOpen(true);
    setNotifications((prev) => prev.filter((n) => n.demoId !== 'demo-nearby-share'));
    setQueueOpenIndex(null);
    setCapsulePreviewId(null);
  }, [stopNearbyTimer]);

  const triggerUnlockFail = useCallback(() => {
    clearUnlockTimer();
    setUnlockState('fail');
    if (settings.generalSettings.vibration) {
      try {
        navigator.vibrate?.([90, 50, 90]);
      } catch {
        // Sin vibración háptica
      }
    }
    unlockTimerRef.current = window.setTimeout(() => {
      setUnlockState('idle');
      unlockTimerRef.current = null;
    }, 1000);
  }, [clearUnlockTimer, settings.generalSettings.vibration]);

  const startUnreadReplay = useCallback(
    (items: IslandNotification[]) => {
      stopReplay();
      const unreadIds = items.filter((n) => !n.read).map((n) => n.id);
      if (unreadIds.length === 0) return;

      let step = 0;
      setCapsulePreviewId(unreadIds[0]);

      if (unreadIds.length > 1) {
        replayTimerRef.current = window.setInterval(() => {
          step += 1;
          if (step >= unreadIds.length) {
            stopReplay();
            return;
          }
          setCapsulePreviewId(unreadIds[step]);
        }, 2800);
      }
    },
    [stopReplay]
  );

  const handleToggleGeneral = (
    key: keyof IslandSettingsState['generalSettings']
  ) => {
    const nextValue = !settings.generalSettings[key];

    setSettings((prev) => ({
      ...prev,
      generalSettings: {
        ...prev.generalSettings,
        [key]: nextValue,
      },
    }));

    if (key === 'gameMode' || key === 'doNotDisturb') {
      if (nextValue) {
        // Al activar Modo Juego o No Molestar: cerrar ventanas/volumen y detener cualquier replay
        stopReplay();
        setQueueOpenIndex(null);
        setVolumeOpen(false);
        setCapsulePreviewId(null);
      } else {
        // Si el otro modo silencioso sigue activo, esperar hasta desactivar ambos
        const otherActive =
          key === 'gameMode'
            ? settings.generalSettings.doNotDisturb
            : settings.generalSettings.gameMode;
        if (!otherActive) {
          startUnreadReplay(notifications);
        }
      }
    }
  };

  const closeWithAnimation = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    setIsClosingWindow(true);
    closeTimerRef.current = window.setTimeout(() => {
      setQueueOpenIndex(null);
      setCapsulePreviewId(null);
      setIsClosingWindow(false);
      closeTimerRef.current = null;
    }, 210);
  }, []);

  // Acción compartida por la CÁPSULA y el CÍRCULO: abre una por una y marca como leída
  const handleCycleQueue = useCallback(() => {
    stopReplay();
    setVolumeOpen(false);
    // En No Molestar nunca se abren ventanas; solo se guardan los logos en el círculo
    if (isDndMode) return;
    if (notifications.length === 0) {
      closeWithAnimation();
      return;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
      setIsClosingWindow(false);
    }
    setCapsulePreviewId(null);

    let nextIndex: number | null = null;
    if (queueOpenIndex === null) {
      nextIndex = 0;
    } else if (queueOpenIndex < notifications.length - 1) {
      nextIndex = queueOpenIndex + 1;
    } else {
      closeWithAnimation();
      return;
    }

    const target = notifications[nextIndex];
    if (target && !target.read) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === target.id ? { ...n, read: true } : n))
      );
    }
    setQueueOpenIndex(nextIndex);
  }, [notifications, queueOpenIndex, closeWithAnimation, isDndMode, stopReplay]);

  // Abrir una app sin leer específica al tocar su logo en el círculo (o puntito en Modo Juego)
  const handleOpenUnreadById = useCallback(
    (id: string) => {
      if (isDndMode) return;
      stopReplay();
      const idx = notifications.findIndex((n) => n.id === id);
      if (idx === -1) return;
      setVolumeOpen(false);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
        setIsClosingWindow(false);
      }
      setCapsulePreviewId(null);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      setQueueOpenIndex(idx);
    },
    [notifications, isDndMode, stopReplay]
  );

  // Abrir directamente la ventana grande de música al tocar la cápsula persistente
  const handleOpenMusicWindow = useCallback(() => {
    if (isDndMode || !activeMusicNotif) return;
    handleOpenUnreadById(activeMusicNotif.id);
  }, [activeMusicNotif, handleOpenUnreadById, isDndMode]);

  // Al llegar una notificación desde Demo: entra como NO LEÍDA (read: false) para mostrar su logo en el círculo
  const handleToggleDemo = (demo: DemoItem) => {
    if (!settings.enabled) {
      setSettings((prev) => ({ ...prev, enabled: true }));
    }

    setVolumeOpen(false);

    if (demo.id === 'demo-faceid') {
      triggerUnlockSuccess();
      return;
    }
    if (demo.id === 'demo-unlock-fail') {
      triggerUnlockFail();
      return;
    }
    if (demo.id === 'demo-headphones') {
      if (headphonesConnected) {
        handleDisconnectHeadphones();
      } else {
        handleConnectHeadphones();
      }
      return;
    }
    if (demo.id === 'demo-nearby-share') {
      handleStartNearbyShare();
      return;
    }

    const isMusicDemo = demo.kind === 'music';
    if (isMusicDemo && musicPlaying && activeMusicNotif?.demoId === demo.id) {
      setMusicPlaying(false);
      setCapsulePreviewId(null);
      setQueueOpenIndex(null);
      return;
    }

    const isTimerDemo = demo.id === 'demo-timer';
    if (isTimerDemo && timerActive) {
      setTimerActive(false);
      setTimerPaused(false);
      setTimerFinished(false);
      setNotifications((prev) => prev.filter((n) => n.demoId !== 'demo-timer'));
      if (queueOpenIndex !== null && notifications[queueOpenIndex]?.demoId === 'demo-timer') {
        setQueueOpenIndex(null);
      }
      return;
    }

    if (!isMusicDemo && !isTimerDemo && capsuleNotification?.demoId === demo.id) {
      setCapsulePreviewId(null);
      return;
    }

    const now = new Date();
    const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const isWeatherDemo = demo.id === 'demo-weather';
    const existing = notifications.find((n) => n.demoId === demo.id);
    const notif: IslandNotification = existing
      ? { ...existing, timestamp, read: isMusicDemo || isTimerDemo || isWeatherDemo ? true : false }
      : {
          id: `${demo.id}-${Date.now()}`,
          demoId: demo.id,
          title: demo.title,
          subtitle: demo.subtitle,
          expandedTitle: demo.expandedTitle,
          expandedSubtitle: demo.expandedSubtitle,
          icon: demo.icon,
          accentColor: demo.accentColor,
          compactRight: demo.compactRight,
          badgeText: demo.badgeText,
          progress: demo.progress,
          kind: demo.kind,
          timestamp,
          read: isMusicDemo || isTimerDemo || isWeatherDemo ? true : false,
        };

    if (isTimerDemo) {
      stopReplay();
      setTimerTotalSec(300);
      setTimerRemainingSec(299);
      setTimerPaused(false);
      setTimerFinished(false);
      setTimerActive(true);
      setNotifications((prev) => [
        notif,
        ...prev.filter((n) => n.demoId !== 'demo-timer'),
      ]);
      setQueueOpenIndex(null);
      setCapsulePreviewId(null);
      return;
    }

    if (isMusicDemo) {
      setMusicPlaying(true);
      if (demo.id === 'demo-ytmusic') {
        setMusicTrackIndex((prev) => (prev === 0 ? 1 : prev));
      }
      setNotifications((prev) => [
        notif,
        ...prev.filter(
          (n) =>
            n.id !== notif.id &&
            n.kind !== 'music' &&
            n.demoId !== 'demo-music' &&
            n.demoId !== 'demo-ytmusic'
        ),
      ]);
      setQueueOpenIndex(null);
      setCapsulePreviewId(null);
      return;
    }

    stopReplay();
    setNotifications((prev) => [notif, ...prev.filter((n) => n.id !== notif.id)]);
    setQueueOpenIndex(null);
    // En Modo Juego o No Molestar NO se expande la isla ni abre ventana; solo se guarda el logo sin leer
    if (isGameMode || isDndMode) {
      setCapsulePreviewId(null);
      return;
    }
    setCapsulePreviewId(notif.id);
  };

  // Botón X: borra ESTA notificación y pasa automáticamente a la siguiente (o cierra si no quedan más)
  const handleDismissNotification = (id: string) => {
    const target = notifications.find((n) => n.id === id);
    if (
      target &&
      (target.kind === 'music' ||
        target.demoId === 'demo-music' ||
        target.demoId === 'demo-ytmusic')
    ) {
      setMusicPlaying(false);
      setVolumeOpen(false);
    }

    if (target?.demoId === 'demo-timer') {
      setTimerActive(false);
      setTimerPaused(false);
      setTimerFinished(false);
    }

    if (target?.demoId === 'demo-screen-rec') {
      setScreenRecording(false);
    }

    setNotifications((prev) => {
      const idx = prev.findIndex((n) => n.id === id);
      const nextList = prev.filter((n) => n.id !== id);

      if (nextList.length === 0) {
        setQueueOpenIndex(null);
      } else if (queueOpenIndex !== null) {
        if (idx < queueOpenIndex) {
          setQueueOpenIndex(queueOpenIndex - 1);
        } else if (queueOpenIndex >= nextList.length) {
          setQueueOpenIndex(nextList.length - 1);
        }
      }

      return nextList;
    });

    if (capsulePreviewId === id) {
      setCapsulePreviewId(null);
    }
  };

  const handleSaveBackup = useCallback(() => {
    const now = new Date();
    const savedAtLabel = formatBackupDate(now);
    const snapshot: IslandBackupSnapshot = {
      version: 1,
      savedAtIso: now.toISOString(),
      savedAtLabel,
      settings,
      notifications,
      musicPlaying,
      musicTrackIndex,
      musicSec,
      musicVolume,
      liveBatteryPct,
      liveBatteryMins,
      headphonesConnected,
      headphonesMode,
      timerActive,
      timerPaused,
      timerTotalSec,
      timerRemainingSec,
      flashlightOn,
    };
    try {
      window.localStorage.setItem(BACKUP_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Almacenamiento local lleno o bloqueado
    }
    setBackupSavedAt(savedAtLabel);
    setBackupFeedback('saved');
    if (settings.generalSettings.vibration) {
      try {
        navigator.vibrate?.(22);
      } catch {
        // Sin vibración háptica
      }
    }
  }, [
    settings,
    notifications,
    musicPlaying,
    musicTrackIndex,
    musicSec,
    musicVolume,
    liveBatteryPct,
    liveBatteryMins,
    headphonesConnected,
    headphonesMode,
    timerActive,
    timerPaused,
    timerTotalSec,
    timerRemainingSec,
    flashlightOn,
  ]);

  const handleRestoreBackup = useCallback(() => {
    try {
      const raw = window.localStorage.getItem(BACKUP_STORAGE_KEY);
      if (!raw) return;
      const snap = JSON.parse(raw) as Partial<IslandBackupSnapshot>;
      if (!snap.settings) return;

      stopReplay();
      stopNearbyTimer();
      clearHeadphonesTimers();
      clearUnlockTimer();

      setSettings({
        ...INITIAL_STATE,
        ...snap.settings,
        powerToggles: { ...INITIAL_STATE.powerToggles, ...snap.settings.powerToggles },
        connectivityToggles: {
          ...INITIAL_STATE.connectivityToggles,
          ...snap.settings.connectivityToggles,
        },
        activityToggles: {
          ...INITIAL_STATE.activityToggles,
          ...snap.settings.activityToggles,
        },
        generalSettings: {
          ...INITIAL_STATE.generalSettings,
          ...snap.settings.generalSettings,
        },
        exemptApps: { ...INITIAL_STATE.exemptApps, ...snap.settings.exemptApps },
      });
      if (Array.isArray(snap.notifications)) {
        setNotifications(snap.notifications);
      }
      if (typeof snap.musicPlaying === 'boolean') setMusicPlaying(snap.musicPlaying);
      if (typeof snap.musicTrackIndex === 'number') setMusicTrackIndex(snap.musicTrackIndex);
      if (typeof snap.musicSec === 'number') setMusicSec(snap.musicSec);
      if (typeof snap.musicVolume === 'number') setMusicVolume(snap.musicVolume);
      if (typeof snap.liveBatteryPct === 'number') setLiveBatteryPct(snap.liveBatteryPct);
      if (typeof snap.liveBatteryMins === 'number') setLiveBatteryMins(snap.liveBatteryMins);
      if (typeof snap.headphonesConnected === 'boolean') {
        setHeadphonesConnected(snap.headphonesConnected);
      }
      if (snap.headphonesMode === 'anc' || snap.headphonesMode === 'transparent') {
        setHeadphonesMode(snap.headphonesMode);
      }
      if (typeof snap.timerActive === 'boolean') setTimerActive(snap.timerActive);
      if (typeof snap.timerPaused === 'boolean') setTimerPaused(snap.timerPaused);
      if (typeof snap.timerTotalSec === 'number') setTimerTotalSec(snap.timerTotalSec);
      if (typeof snap.timerRemainingSec === 'number') {
        setTimerRemainingSec(snap.timerRemainingSec);
      }
      if (typeof snap.flashlightOn === 'boolean') setFlashlightOn(snap.flashlightOn);

      setHeadphonesDisconnectedToast(false);
      setTimerFinished(false);
      setNearbyPhotoModalOpen(false);
      setVolumeOpen(false);
      setVoiceOpen(false);
      setQueueOpenIndex(null);
      setCapsulePreviewId(null);
      setUnlockState('idle');
      setIsPhoneLocked(false);

      if (typeof snap.savedAtLabel === 'string') {
        setBackupSavedAt(snap.savedAtLabel);
      }
      setBackupFeedback('restored');
      if (snap.settings.generalSettings?.vibration) {
        try {
          navigator.vibrate?.([20, 30, 20]);
        } catch {
          // Sin vibración háptica
        }
      }
    } catch {
      // Error leyendo copia guardada
    }
  }, [clearHeadphonesTimers, clearUnlockTimer, stopNearbyTimer, stopReplay]);

  const handleReplyNotification = (id: string, text: string) => {
    const target = notifications.find((n) => n.id === id);
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, replied: true, replyText: text, read: true } : n
      )
    );
    if (capsulePreviewId === id) {
      setCapsulePreviewId(null);
    }
    if (target?.demoId === 'demo-whatsapp') {
      window.setTimeout(() => {
        closeWithAnimation();
      }, 950);
    }
  };

  if (androidCompat.isAndroid && !androidCompat.isSupported) {
    return (
      <UnsupportedAndroidScreen detectedVersion={androidCompat.versionLabel} />
    );
  }

  if (simulateOldAndroid) {
    return (
      <UnsupportedAndroidScreen
        detectedVersion="Android 7.0"
        onExitTest={() => setSimulateOldAndroid(false)}
      />
    );
  }

  return (
    <div className="min-h-screen w-full si-stage flex items-center justify-center sm:py-6 sm:px-4">
      <OfflineIndicator />
      {/* Marco del teléfono 390x844 */}
      <div
        className="relative w-full h-screen sm:w-[390px] sm:h-[844px] sm:rounded-[48px] overflow-hidden flex flex-col si-wallpaper"
        style={{
          transform: 'translateZ(0)',
          boxShadow:
            '0 32px 80px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.16), 0 0 0 8px #1D1A16',
        }}
      >
        {showSplash && (
          <SplashScreen
            onDismiss={() => setShowSplash(false)}
            accentColor={accentColor}
          />
        )}

        {isPhoneLocked && (
          <LockScreenOverlay
            unlockState={unlockState}
            onUnlockSuccess={triggerUnlockSuccess}
            onUnlockFail={triggerUnlockFail}
            accentColor={accentColor}
          />
        )}

        {nearbyPhotoModalOpen && (
          <ReceivedPhotoModal onClose={() => setNearbyPhotoModalOpen(false)} />
        )}

        {/* Barra de estado fija + Dynamic Island + círculo sincronizado + ventana limpia */}
        <StatusBarAndIsland
          settings={settings}
          notifications={notifications}
          capsuleNotification={capsuleNotification}
          queueOpenIndex={queueOpenIndex}
          isClosingWindow={isClosingWindow}
          musicPlaying={musicPlaying}
          musicTrackIndex={musicTrackIndex}
          musicSec={musicSec}
          musicVolume={musicVolume}
          volumeOpen={volumeOpen}
          liveBatteryPct={liveBatteryPct}
          liveBatteryMins={liveBatteryMins}
          timerActive={timerActive}
          timerPaused={timerPaused}
          timerTotalSec={timerTotalSec}
          timerRemainingSec={timerRemainingSec}
          timerFinished={timerFinished}
          flashlightOn={flashlightOn}
          flashlightFlashKey={flashlightFlashKey}
          screenRecording={screenRecording}
          screenRecSec={screenRecSec}
          unlockState={unlockState}
          voiceOpen={voiceOpen}
          onOpenVoiceAssistant={() => {
            setQueueOpenIndex(null);
            setVolumeOpen(false);
            setVoiceOpen(true);
          }}
          onCloseVoiceAssistant={() => setVoiceOpen(false)}
          onVoiceAction={handleVoiceAction}
          headphonesConnected={headphonesConnected}
          headphonesDisconnectedToast={headphonesDisconnectedToast}
          headphonesMode={headphonesMode}
          headphonesLowestPct={Math.min(80, 75)}
          onChangeHeadphonesMode={handleChangeHeadphonesMode}
          onDisconnectHeadphones={handleDisconnectHeadphones}
          nearbyPhase={nearbyPhase}
          nearbyPct={nearbyPct}
          onAcceptNearby={handleAcceptNearby}
          onRejectNearby={handleRejectNearby}
          onOpenNearbyFile={handleOpenNearbyFile}
          onToggleFlashlight={() => {
            setFlashlightOn((on) => !on);
            setFlashlightFlashKey((k) => k + 1);
            if (settings.generalSettings.vibration) {
              try {
                navigator.vibrate?.(16);
              } catch {
                // Sin vibración háptica
              }
            }
          }}
          onToggleScreenRecording={() => {
            setVolumeOpen(false);
            if (screenRecording) {
              setScreenRecording(false);
              setNotifications((prev) => prev.filter((n) => n.demoId !== 'demo-screen-rec'));
              if (queueOpenIndex !== null && notifications[queueOpenIndex]?.demoId === 'demo-screen-rec') {
                setQueueOpenIndex(null);
              }
            } else {
              setScreenRecSec(12);
              setScreenRecording(true);
              const now = new Date();
              const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(
                now.getMinutes()
              ).padStart(2, '0')}`;
              const recNotif: IslandNotification = {
                id: `demo-screen-rec-${Date.now()}`,
                demoId: 'demo-screen-rec',
                title: 'Grabación de pantalla',
                subtitle: 'Capturando 1080p',
                expandedTitle: 'Grabando pantalla',
                expandedSubtitle: 'Audio del sistema incluido',
                icon: 'video',
                accentColor: '#F48484',
                compactRight: 'REC',
                kind: 'activity',
                timestamp,
                read: true,
              };
              setNotifications((prev) => [
                recNotif,
                ...prev.filter((n) => n.demoId !== 'demo-screen-rec'),
              ]);
              setQueueOpenIndex(null);
              setCapsulePreviewId(null);
            }
          }}
          onToggleTimerPause={() => setTimerPaused((p) => !p)}
          onStopTimer={() => {
            setTimerActive(false);
            setTimerPaused(false);
            setTimerFinished(false);
            setNotifications((prev) => prev.filter((n) => n.demoId !== 'demo-timer'));
            if (queueOpenIndex !== null && notifications[queueOpenIndex]?.demoId === 'demo-timer') {
              setQueueOpenIndex(null);
            }
          }}
          onTestTimerFinish={() => {
            setTimerTotalSec(10);
            setTimerRemainingSec(3);
            setTimerPaused(false);
            setTimerFinished(false);
          }}
          onToggleMusicPlaying={() => setMusicPlaying((p) => !p)}
          onChangeMusicTrack={setMusicTrackIndex}
          onSeekMusicSec={setMusicSec}
          onChangeVolume={setMusicVolume}
          onOpenVolumeControl={() => {
            setQueueOpenIndex(null);
            setVolumeOpen(true);
          }}
          onCloseVolumeControl={() => setVolumeOpen(false)}
          onOpenMusicWindow={handleOpenMusicWindow}
          onCycleQueue={handleCycleQueue}
          onOpenUnreadById={handleOpenUnreadById}
          onCloseWindow={closeWithAnimation}
          onDismissNotification={handleDismissNotification}
          onReplyNotification={handleReplyNotification}
          accentColor={accentColor}
        />

        {/* Área de contenido */}
        <main className="flex-1 overflow-y-auto si-scroll">
          {activeTab === 'home' && (
            <HomeScreen
              settings={settings}
              onUpdate={handleUpdate}
              onToggleFeature={handleToggleFeature}
              onReplaySplash={() => setShowSplash(true)}
              backupSavedAt={backupSavedAt}
              backupFeedback={backupFeedback}
              onSaveBackup={handleSaveBackup}
              onRestoreBackup={handleRestoreBackup}
              accentColor={accentColor}
            />
          )}

          {activeTab === 'ati' && (
            <ATiScreen
              settings={settings}
              onUpdate={handleUpdate}
              accentColor={accentColor}
            />
          )}

          {activeTab === 'demo' && (
            <DemoScreen
              activeDemoId={activeDemoId}
              onToggleDemo={handleToggleDemo}
              islandEnabled={settings.enabled}
              accentColor={accentColor}
            />
          )}

          {activeTab === 'ajustes' && (
            <AjustesScreen
              settings={settings}
              onUpdate={handleUpdate}
              onToggleGeneral={handleToggleGeneral}
              onReplaySplash={() => setShowSplash(true)}
              onLockPhone={() => {
                clearUnlockTimer();
                setQueueOpenIndex(null);
                setVolumeOpen(false);
                setVoiceOpen(false);
                setCapsulePreviewId(null);
                setUnlockState('idle');
                setIsPhoneLocked(true);
              }}
              onTestOldAndroid={() => setSimulateOldAndroid(true)}
              accentColor={accentColor}
            />
          )}
        </main>

        <BottomNavBar
          activeTab={activeTab}
          onSelect={setActiveTab}
          accentColor={accentColor}
        />
      </div>
    </div>
  );
}
