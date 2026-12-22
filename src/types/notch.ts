export type NotchEventMode =
  | 'idle'
  | 'music'
  | 'call'
  | 'timer'
  | 'battery'
  | 'notification';

export type DeviceCutoutId =
  | 'xiaomi14'
  | 'samsungS24'
  | 'pocoF6'
  | 'pillWide'
  | 'teardrop';

export type AccentThemeId =
  | 'aurora'
  | 'obsidian'
  | 'indigo'
  | 'hypercyan'
  | 'emerald'
  | 'amber';

export interface DevicePreset {
  id: DeviceCutoutId;
  name: string;
  brand: string;
  osLabel: string;
  cameraWidth: number;
  cameraHeight: number;
  cameraTopOffset: number;
  cameraRadius: string;
  description: string;
}

export interface AccentTheme {
  id: AccentThemeId;
  name: string;
  primaryHex: string;
  secondaryHex: string;
  tertiaryHex: string;
  cssGradient: string;
  borderGlow: string;
}

export interface NotchConfig {
  deviceId: DeviceCutoutId;
  themeId: AccentThemeId;
  baseWidth: number;
  capsuleWidthPercent: number;
  baseHeight: number;
  cornerRadius: number;
  offsetX: number;
  offsetY: number;
  springStiffness: number;
  springDamping: number;
  capsuleOpacity: number;
  showBorderGlow: boolean;
  fullscreenDemo: boolean;
}

export interface ProjectFile {
  path: string;
  folder: string;
  name: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'properties' | 'markdown';
  description: string;
  content: string;
}

export const GENERATED_ASSETS = {
  appIcon: '/src/assets/images/dynamicnotch_app_icon_1797736722776.jpg',
  albumCover: '/src/assets/images/album_cover_midnight_1797736723824.jpg',
  wallpaper: '/src/assets/images/phone_wallpaper_hyperos_1797736724650.jpg',
} as const;

export const DEVICE_PRESETS: DevicePreset[] = [
  {
    id: 'xiaomi14',
    name: 'Xiaomi 14 / Pro',
    brand: 'Xiaomi',
    osLabel: 'HyperOS 2',
    cameraWidth: 18,
    cameraHeight: 18,
    cameraTopOffset: 12,
    cameraRadius: '9999px',
    description: 'Perforación central estándar con borde simétrico superior.',
  },
  {
    id: 'pocoF6',
    name: 'POCO F6 / Redmi',
    brand: 'Xiaomi',
    osLabel: 'HyperOS',
    cameraWidth: 20,
    cameraHeight: 20,
    cameraTopOffset: 10,
    cameraRadius: '9999px',
    description: 'Recorte superior compacto optimizado para modo inmersivo.',
  },
  {
    id: 'samsungS24',
    name: 'Galaxy S24 Ultra',
    brand: 'Samsung',
    osLabel: 'One UI 6.1',
    cameraWidth: 14,
    cameraHeight: 14,
    cameraTopOffset: 14,
    cameraRadius: '9999px',
    description: 'Perforación mínima centrada con altura de barra reducida.',
  },
  {
    id: 'pillWide',
    name: 'Doble Cámara',
    brand: 'Genérico',
    osLabel: 'Android 14',
    cameraWidth: 58,
    cameraHeight: 18,
    cameraTopOffset: 12,
    cameraRadius: '9999px',
    description: 'Módulo horizontal amplio tipo isla con sensores duales.',
  },
  {
    id: 'teardrop',
    name: 'Notch Gota',
    brand: 'Redmi / Moto',
    osLabel: 'Android 13+',
    cameraWidth: 32,
    cameraHeight: 22,
    cameraTopOffset: 0,
    cameraRadius: '0 0 18px 18px',
    description: 'Muesca pegada al marco superior del panel AMOLED.',
  },
];

export const ACCENT_THEMES: AccentTheme[] = [
  {
    id: 'aurora',
    name: 'Aurora (Ícono)',
    primaryHex: '#7C3AED',
    secondaryHex: '#3B82F6',
    tertiaryHex: '#EC4899',
    cssGradient: 'linear-gradient(120deg, #7C3AED 0%, #3B82F6 52%, #EC4899 100%)',
    borderGlow: 'rgba(124, 58, 237, 0.55)',
  },
  {
    id: 'obsidian',
    name: 'OLED Puro',
    primaryHex: '#F4F4F7',
    secondaryHex: '#A1A1AA',
    tertiaryHex: '#52525B',
    cssGradient: 'linear-gradient(120deg, rgba(255,255,255,0.45) 0%, rgba(161,161,170,0.22) 100%)',
    borderGlow: 'rgba(255, 255, 255, 0.2)',
  },
  {
    id: 'indigo',
    name: 'Índigo Eléctrico',
    primaryHex: '#6366F1',
    secondaryHex: '#818CF8',
    tertiaryHex: '#38BDF8',
    cssGradient: 'linear-gradient(120deg, #6366F1 0%, #818CF8 55%, #38BDF8 100%)',
    borderGlow: 'rgba(99, 102, 241, 0.5)',
  },
  {
    id: 'hypercyan',
    name: 'Cian HyperOS',
    primaryHex: '#06B6D4',
    secondaryHex: '#3B82F6',
    tertiaryHex: '#67E8F9',
    cssGradient: 'linear-gradient(120deg, #06B6D4 0%, #3B82F6 60%, #67E8F9 100%)',
    borderGlow: 'rgba(6, 182, 212, 0.48)',
  },
  {
    id: 'emerald',
    name: 'Esmeralda Carga',
    primaryHex: '#10B981',
    secondaryHex: '#34D399',
    tertiaryHex: '#059669',
    cssGradient: 'linear-gradient(120deg, #10B981 0%, #34D399 60%, #06B6D4 100%)',
    borderGlow: 'rgba(16, 185, 129, 0.45)',
  },
  {
    id: 'amber',
    name: 'Ámbar Alerta',
    primaryHex: '#F59E0B',
    secondaryHex: '#FB923C',
    tertiaryHex: '#F43F5E',
    cssGradient: 'linear-gradient(120deg, #F59E0B 0%, #FB923C 55%, #F43F5E 100%)',
    borderGlow: 'rgba(245, 158, 11, 0.45)',
  },
];

export const DEFAULT_CONFIG: NotchConfig = {
  deviceId: 'xiaomi14',
  themeId: 'aurora',
  baseWidth: 112,
  capsuleWidthPercent: 55,
  baseHeight: 32,
  cornerRadius: 24,
  offsetX: 0,
  offsetY: 6,
  springStiffness: 380,
  springDamping: 0.76,
  capsuleOpacity: 96,
  showBorderGlow: true,
  fullscreenDemo: false,
};
