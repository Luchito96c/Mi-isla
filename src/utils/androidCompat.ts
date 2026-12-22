export const ANDROID_SDK_CONFIG = {
  minSdkVersion: 26,
  targetSdkVersion: 34,
  compileSdkVersion: 34,
  minAndroidMajor: 8,
  minAndroidLabel: 'Android 8.0 Oreo',
  targetAndroidLabel: 'Android 14',
  supportedRangeLabel: 'Android 8.0 – 16',
  unsupportedMessage:
    'Tu teléfono necesita Android 8.0 o más para usar la isla',
} as const;

export interface AndroidCompatInfo {
  isAndroid: boolean;
  major: number | null;
  minor: number | null;
  versionLabel: string;
  isSupported: boolean;
  message: string | null;
}

/**
 * Detecta la versión de Android desde el User-Agent y valida compatibilidad
 * con el rango Android 8.0 Oreo (SDK 26) hasta Android 16.
 */
export function detectAndroidVersion(
  userAgent?: string
): AndroidCompatInfo {
  const ua =
    userAgent ??
    (typeof navigator !== 'undefined' ? navigator.userAgent : '');

  const match = ua.match(/Android\s+(\d+)(?:\.(\d+))?/i);
  if (!match) {
    return {
      isAndroid: false,
      major: null,
      minor: null,
      versionLabel: ANDROID_SDK_CONFIG.supportedRangeLabel,
      isSupported: true,
      message: null,
    };
  }

  const major = Number.parseInt(match[1], 10);
  const minor = match[2] ? Number.parseInt(match[2], 10) : 0;
  const versionLabel = minor > 0 ? `Android ${major}.${minor}` : `Android ${major}`;
  const isSupported = major >= ANDROID_SDK_CONFIG.minAndroidMajor;

  return {
    isAndroid: true,
    major,
    minor,
    versionLabel,
    isSupported,
    message: isSupported ? null : ANDROID_SDK_CONFIG.unsupportedMessage,
  };
}
