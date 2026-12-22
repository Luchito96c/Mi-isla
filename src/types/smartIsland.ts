export type NavTab = 'home' | 'ati' | 'demo' | 'ajustes';

export type OrientationMode = 'portrait' | 'landscape';

export type IslandStyleMode = 'compact-pill' | 'iphone-notch';

export type AnimationSpeed = 'relajado' | 'normal' | 'snappy';

export type AccentThemeId = 'arena' | 'hielo' | 'menta' | 'coral';

export type AppLanguage = 'es' | 'en';

export type IconKey =
  | 'plug'
  | 'unplug'
  | 'battery-full'
  | 'battery-low'
  | 'leaf'
  | 'wifi'
  | 'bluetooth'
  | 'plane'
  | 'hotspot'
  | 'signal'
  | 'nfc'
  | 'headphones'
  | 'share'
  | 'gps'
  | 'shield'
  | 'music'
  | 'phone'
  | 'timer'
  | 'nav'
  | 'mic'
  | 'download'
  | 'flashlight'
  | 'zap'
  | 'alarm'
  | 'clock'
  | 'radio'
  | 'calendar'
  | 'message'
  | 'camera'
  | 'cloud'
  | 'activity'
  | 'lock'
  | 'usb'
  | 'video'
  | 'scan'
  | 'copy'
  | 'upload'
  | 'wifi-off'
  | 'phone-call';

export interface HomeFeatureItem {
  id: string;
  label: string;
  icon: IconKey;
}

export interface DemoItem {
  id: string;
  group: 'connectivity' | 'activities' | 'power';
  title: string;
  subtitle: string;
  icon: IconKey;
  accentColor: string;
  compactRight: string;
  expandedTitle: string;
  expandedSubtitle: string;
  badgeText?: string;
  progress?: number;
  kind: 'connectivity' | 'music' | 'call' | 'timer' | 'activity' | 'power';
}

export interface AccentTheme {
  id: AccentThemeId;
  name: string;
  hex: string;
  darkBg: string;
}

export interface IslandNotification {
  id: string;
  demoId: string;
  title: string;
  subtitle: string;
  expandedTitle: string;
  expandedSubtitle: string;
  icon: IconKey;
  accentColor: string;
  compactRight: string;
  badgeText?: string;
  progress?: number;
  kind: DemoItem['kind'];
  timestamp: string;
  replied?: boolean;
  replyText?: string;
  read?: boolean;
}

export interface IslandSettingsState {
  enabled: boolean;
  orientation: OrientationMode;
  styleMode: IslandStyleMode;
  animationSpeed: AnimationSpeed;
  widthScale: number; // 85 - 120
  islandWidthPx: number; // 80 - 200 (default 126)
  islandOffsetX: number; // -100 to +100 (default 0)
  islandOffsetY: number; // 0 to 50 (default 8)
  heightPx: number; // 28 - 44 (default 37)
  topOffsetPx: number; // 0 - 50 (default 8)
  cameraCutout: 'centro' | 'izquierda' | 'sin-corte';
  shadowEnabled: boolean;
  shadowStrength: number; // 0 - 100
  exemptApps: Record<string, boolean>;
  powerToggles: Record<string, boolean>;
  connectivityToggles: Record<string, boolean>;
  activityToggles: Record<string, boolean>;
  generalSettings: {
    alwaysVisible: boolean;
    lockScreen: boolean;
    hideFullscreen: boolean;
    vibration: boolean;
    sounds: boolean;
    expandOnlyOnTap: boolean;
    gameMode: boolean;
    doNotDisturb: boolean;
  };
  accentTheme: AccentThemeId;
  language: AppLanguage;
}
